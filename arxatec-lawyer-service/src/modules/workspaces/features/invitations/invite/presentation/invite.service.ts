import path from 'path';
import process from 'node:process';
import ejs from 'ejs';

import {
  createInvitation,
  deleteInvitation,
  findExistingInvitation,
  findWorkspaceMemberByEmail,
  findWorkspaceMember,
  getWorkspaceEmailInfo,
  getInviterEmailInfo,
  getWorkspaceUserCapacity,
} from '../data/invite.repository';
import type { InviteRequest } from '../domain/invite.payload';
import { AppError, sendEmail } from '../../../../../../utils';
import { WORKSPACES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { WORKSPACE_ROLES, type WorkspaceRole } from '../../../../../../types';
import { assertMaxUsersLimit } from '../../../../../../utils/plan_policy';

function roleLabel(role: WorkspaceRole): string {
  if (role === WORKSPACE_ROLES.OWNER) return 'Owner';
  if (role === WORKSPACE_ROLES.ADMIN) return 'Admin';
  return 'Member';
}

export async function inviteService(
  workspaceId: string,
  request: InviteRequest,
  userId: string,
): Promise<void> {
  const member = await findWorkspaceMember(workspaceId, userId);

  if (!member || (member.role !== WORKSPACE_ROLES.OWNER && member.role !== WORKSPACE_ROLES.ADMIN)) {
    throw new AppError(
      WORKSPACES_MESSAGES.NO_PERMISSIONS_TO_INVITE_MEMBER,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  const email = request.email.trim().toLowerCase();

  const existingMember = await findWorkspaceMemberByEmail(workspaceId, email);

  if (existingMember) {
    throw new AppError(
      WORKSPACES_MESSAGES.USER_ALREADY_MEMBER_ERROR,
      HttpStatusCodes.CONFLICT.code,
    );
  }

  const existingInvitation = await findExistingInvitation(workspaceId, email);

  if (existingInvitation) {
    throw new AppError(
      WORKSPACES_MESSAGES.INVITATION_ALREADY_EXISTS_ERROR,
      HttpStatusCodes.CONFLICT.code,
    );
  }

  const capacity = await getWorkspaceUserCapacity(workspaceId);

  if (!capacity?.subscription?.plan) {
    throw new AppError(
      WORKSPACES_MESSAGES.WORKSPACE_PLAN_NOT_FOUND,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  assertMaxUsersLimit({
    currentUsers: capacity._count.members,
    pendingInvitations: capacity._count.invitations,
    maxUsers: capacity.subscription.plan.max_users,
  });

  const role = request.role ?? WORKSPACE_ROLES.MEMBER;

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  const invitation = await createInvitation({
    workspaceId,
    email,
    role,
    invitedBy: userId,
    expiresAt,
  });

  try {
    await sendInvitationEmail({
      to: email,
      workspaceId,
      invitedBy: userId,
      role,
      expiresAt,
    });
  } catch {
    await deleteInvitation(invitation.id);

    throw new AppError(
      WORKSPACES_MESSAGES.ERROR_SENDING_INVITATION_EMAIL,
      HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
    );
  }
}

type SendInvitationEmailInput = {
  to: string;
  workspaceId: string;
  invitedBy: string;
  role: WorkspaceRole;
  expiresAt: Date;
};

async function sendInvitationEmail(input: SendInvitationEmailInput): Promise<void> {
  const [workspace, inviter] = await Promise.all([
    getWorkspaceEmailInfo(input.workspaceId),
    getInviterEmailInfo(input.invitedBy),
  ]);

  const workspaceName = workspace?.name ?? 'un workspace';
  const inviterName = inviter ? `${inviter.first_name} ${inviter.last_name}`.trim() : 'Un usuario';

  const filePath = path.join(process.cwd(), 'public', 'templates', 'workspace_invitation.ejs');

  const subject = `Invitación a ${workspaceName} - Arxatec`;

  const text = `${inviterName} te invitó a unirte a ${workspaceName} como ${roleLabel(
    input.role,
  )}. Esta invitación expira el ${input.expiresAt.toLocaleDateString()}.`;

  const html = await ejs.renderFile(filePath, {
    workspaceName,
    inviterName,
    role: roleLabel(input.role),
    expiresAt: input.expiresAt.toLocaleDateString(),
  });

  await sendEmail(input.to, subject, text, html);
}