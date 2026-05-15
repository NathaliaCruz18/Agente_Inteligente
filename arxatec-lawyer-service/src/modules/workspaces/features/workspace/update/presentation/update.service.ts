// @ts-ignore
import type { Express } from 'express';
import { getWorkspaceById, updateWorkspace, findWorkspaceMember } from '../data/update.repository';
import { UpdateRequest } from '../domain/update.payload';
import { AppError } from '../../../../../../utils';
import {
  WORKSPACES_MESSAGES,
  HttpStatusCodes,
} from '../../../../../../constants';
import { WORKSPACE_ROLES } from '../../../../../../types';
import { uploadFile, deleteFile } from '../../../../../../infrastructure';

export async function updateService(
  workspaceId: string,
  request: UpdateRequest,
  userId: string,
  avatar: Express.Multer.File | undefined,
) {
  const workspace = await getWorkspaceById(workspaceId);
  if (!workspace)
    throw new AppError(WORKSPACES_MESSAGES.WORKSPACE_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);

  const member = await findWorkspaceMember(workspaceId, userId);
  if (!member || (member.role !== WORKSPACE_ROLES.OWNER && member.role !== WORKSPACE_ROLES.ADMIN))
    throw new AppError(
      WORKSPACES_MESSAGES.NO_PERMISSIONS_TO_UPDATE_WORKSPACE,
      HttpStatusCodes.FORBIDDEN.code,
    );

  let avatarUrl: string | null | undefined = workspace.avatar ?? undefined;

  if (avatar) {
    // Si hay un archivo, subirlo y actualizar
    if (avatarUrl) {
      const oldKey = avatarUrl.split('.amazonaws.com/')[1];
      if (oldKey) await deleteFile(oldKey);
    }
    const uploaded = await uploadFile(avatar, 'public/workspaces/avatars');
    avatarUrl = uploaded.url;
  } else if (request.isNewAvatar === true) {
    // Si avatar es null y isNewAvatar es true, eliminar la imagen
    if (avatarUrl) {
      const oldKey = avatarUrl.split('.amazonaws.com/')[1];
      if (oldKey) await deleteFile(oldKey);
    }
    avatarUrl = null;
  }
  // Si avatar es null y isNewAvatar es false o undefined, no hacer nada (mantener avatarUrl como está)

  await updateWorkspace(workspaceId, {
    ...request,
    avatar: avatarUrl,
  });
}
