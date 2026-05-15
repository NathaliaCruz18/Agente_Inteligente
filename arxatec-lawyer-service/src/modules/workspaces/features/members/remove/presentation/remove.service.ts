import { findWorkspaceMember, deleteWorkspaceMember } from '../data/remove.repository';
import { RemoveRequest } from '../domain/remove.payload';
import { AppError } from '../../../../../../utils';
import { WORKSPACES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { WORKSPACE_ROLES } from '../../../../../../types';

export async function removeService(workspaceId: string, request: RemoveRequest, userId: string) {
  const currentMember = await findWorkspaceMember(workspaceId, userId);
  if (!currentMember) {
    throw new AppError(WORKSPACES_MESSAGES.USER_NOT_MEMBER_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  const targetMember = await findWorkspaceMember(workspaceId, request.user_id);
  if (!targetMember) {
    throw new AppError(WORKSPACES_MESSAGES.USER_NOT_MEMBER_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  const isSelfRemoval = request.user_id === userId;

  if (isSelfRemoval) {
    await deleteWorkspaceMember(targetMember.id);
    return;
  }

  if (currentMember.role !== WORKSPACE_ROLES.OWNER) {
    throw new AppError(
      WORKSPACES_MESSAGES.NO_PERMISSIONS_TO_REMOVE_MEMBER,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  await deleteWorkspaceMember(targetMember.id);
}
