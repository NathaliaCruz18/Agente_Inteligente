import { WORKSPACES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import {
  findWorkspaceById,
  findWorkspaceAssetsForDeletion,
  deleteWorkspace,
  findWorkspaceMember,
} from '../data/delete.repository';
import { WORKSPACE_ROLES } from '../../../../../../types';
import { deleteFile as deleteFileFromS3, keyFromS3Url } from '../../../../../../infrastructure/aws';
import { logger } from '../../../../../../config';

export async function deleteService(workspaceId: string, userId: string) {
  const workspace = await findWorkspaceById(workspaceId);

  if (!workspace)
    throw new AppError(
      WORKSPACES_MESSAGES.WORKSPACE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );

  const member = await findWorkspaceMember(workspaceId, userId);

  if (!member || member.role !== WORKSPACE_ROLES.OWNER)
    throw new AppError(
      WORKSPACES_MESSAGES.NO_PERMISSIONS_TO_DELETE_WORKSPACE,
      HttpStatusCodes.FORBIDDEN.code,
    );

  const assets = await findWorkspaceAssetsForDeletion(workspaceId);
  if (!assets) return;

  try {
    const avatarKey = keyFromS3Url(assets.avatar);
    if (avatarKey) await deleteFileFromS3(avatarKey);

    for (const file of assets.files) {
      await deleteFileFromS3(file.key);
    }

    for (const client of assets.contacts) {
      const key = keyFromS3Url(client.profile_image);
      if (key) await deleteFileFromS3(key);
    }
  } catch (error) {
    logger.error({ error, workspaceId }, 'Error deleting workspace files from S3');
    throw new AppError(
      WORKSPACES_MESSAGES.WORKSPACE_DELETE_S3_ERROR,
      HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
    );
  }

  await deleteWorkspace(workspaceId);
}
