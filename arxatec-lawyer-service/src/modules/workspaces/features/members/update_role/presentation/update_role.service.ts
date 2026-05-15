import { findWorkspaceMember, updateMemberRole } from '../data/update_role.repository';
import { UpdateRoleRequest } from '../domain/update_role.payload';
import { AppError } from '../../../../../../utils';
import { WORKSPACES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { WORKSPACE_ROLES } from '../../../../../../types';

export async function updateRoleService(
  workspaceId: string,
  request: UpdateRoleRequest,
  userId: string,
) {
  // Verify that the user has permissions (admin or owner)
  const currentMember = await findWorkspaceMember(workspaceId, userId);
  if (
    !currentMember ||
    (currentMember.role !== WORKSPACE_ROLES.OWNER && currentMember.role !== WORKSPACE_ROLES.ADMIN)
  ) {
    throw new AppError(
      WORKSPACES_MESSAGES.NO_PERMISSIONS_TO_UPDATE_ROLE,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  // Verify that the target user is a member of the workspace
  const targetMember = await findWorkspaceMember(workspaceId, request.user_id);
  if (!targetMember) {
    throw new AppError(WORKSPACES_MESSAGES.USER_NOT_MEMBER_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  // Verify that the user is not trying to update their own role (only owner can change owner role)
  if (request.user_id === userId && currentMember.role !== WORKSPACE_ROLES.OWNER) {
    throw new AppError(
      WORKSPACES_MESSAGES.CANNOT_UPDATE_OWN_ROLE_ERROR,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  // Verify that only owner can assign owner role
  if (request.role === WORKSPACE_ROLES.OWNER && currentMember.role !== WORKSPACE_ROLES.OWNER) {
    throw new AppError(
      WORKSPACES_MESSAGES.ONLY_OWNER_CAN_ASSIGN_OWNER_ROLE_ERROR,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  // Update the member role
  await updateMemberRole(targetMember.id, request.role);
}
