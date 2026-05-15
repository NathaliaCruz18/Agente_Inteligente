import {
  findInvitationById,
  updateInvitationStatus,
  createWorkspaceMember,
  findWorkspaceMember,
  deleteInvitation,
  countWorkspaceMembers,
} from '../data/accept_invitation.repository';
import type { AcceptInvitationRequest } from '../domain/accept_invitation.payload';
import { AppError } from '../../../../../../utils';
import { WORKSPACES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { INVITATION_STATUS } from '../../../../../../types';
import { assertMaxUsersLimit, resolveWorkspacePlanContext } from '../../../../../../utils/plan_policy';

export async function acceptInvitationService(
  request: AcceptInvitationRequest,
  userId: string,
  userEmail: string,
): Promise<void> {
  const invitation = await findInvitationById(request.invitation_id);

  if (!invitation) {
    throw new AppError(
      WORKSPACES_MESSAGES.INVITATION_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  if (invitation.email.toLowerCase() !== userEmail.toLowerCase()) {
    throw new AppError(
      WORKSPACES_MESSAGES.INVITATION_EMAIL_MISMATCH_ERROR,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  if (invitation.status !== INVITATION_STATUS.PENDING) {
    throw new AppError(
      WORKSPACES_MESSAGES.INVITATION_ALREADY_PROCESSED_ERROR,
      HttpStatusCodes.CONFLICT.code,
    );
  }

  if (new Date() > invitation.expires_at) {
    await updateInvitationStatus(invitation.id, INVITATION_STATUS.EXPIRED);

    throw new AppError(
      WORKSPACES_MESSAGES.INVITATION_EXPIRED_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  const existingMember = await findWorkspaceMember(invitation.workspace_id, userId);

  if (existingMember) {
    await deleteInvitation(invitation.id);

    throw new AppError(
      WORKSPACES_MESSAGES.USER_ALREADY_MEMBER_ERROR,
      HttpStatusCodes.CONFLICT.code,
    );
  }

  const [membersCount, planContext] = await Promise.all([
    countWorkspaceMembers(invitation.workspace_id),
    resolveWorkspacePlanContext(invitation.workspace_id),
  ]);

  if (!planContext) {
    throw new AppError(
      WORKSPACES_MESSAGES.WORKSPACE_PLAN_NOT_FOUND,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  assertMaxUsersLimit({
    currentUsers: membersCount,
    maxUsers: planContext.max_users,
  });

  await createWorkspaceMember(invitation.workspace_id, userId, invitation.role);
  await deleteInvitation(invitation.id);
}