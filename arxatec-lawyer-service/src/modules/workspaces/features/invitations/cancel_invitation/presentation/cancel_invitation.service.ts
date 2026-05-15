import {
  findInvitationById,
  deleteInvitation,
  findWorkspaceMember,
} from '../data/cancel_invitation.repository';
import { CancelInvitationRequest } from '../domain/cancel_invitation.payload';
import { AppError } from '../../../../../../utils';
import { WORKSPACES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { WORKSPACE_ROLES } from '../../../../../../types';

export async function cancelInvitationService(
  workspaceId: string,
  request: CancelInvitationRequest,
  userId: string,
) {
  // Verify that the user has permissions (admin or owner)
  const member = await findWorkspaceMember(workspaceId, userId);
  if (!member || (member.role !== WORKSPACE_ROLES.OWNER && member.role !== WORKSPACE_ROLES.ADMIN)) {
    throw new AppError(
      WORKSPACES_MESSAGES.NO_PERMISSIONS_TO_CANCEL_INVITATION,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  // Search for the invitation
  const invitation = await findInvitationById(request.invitation_id);

  if (!invitation) {
    throw new AppError(
      WORKSPACES_MESSAGES.INVITATION_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  // Verify that the invitation belongs to the workspace
  if (invitation.workspace_id !== workspaceId) {
    throw new AppError(
      WORKSPACES_MESSAGES.INVITATION_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  // Delete the invitation
  await deleteInvitation(request.invitation_id);
}
