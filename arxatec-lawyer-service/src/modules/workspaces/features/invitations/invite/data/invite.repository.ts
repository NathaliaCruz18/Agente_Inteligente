import prisma from '../../../../../../config/prisma_client';
import { mapWorkspaceRoleToPrisma } from '../../../../../../infrastructure/mappers/workspaces';
import { INVITATION_STATUS } from '../../../../../../types';
import { CreateInvitationData } from '../domain/invite.types'

export function createInvitation(data: CreateInvitationData) {
  return prisma.workspace_invitations.create({
    data: {
      workspace_id: data.workspaceId,
      email: data.email.trim().toLowerCase(),
      role: mapWorkspaceRoleToPrisma(data.role),
      invited_by: data.invitedBy,
      expires_at: data.expiresAt,
    },
    select: {
      id: true,
      email: true,
      role: true,
      expires_at: true,
      workspace_id: true,
      invited_by: true,
    },
  });
}

export function deleteInvitation(invitationId: string): Promise<void> {
  return prisma.workspace_invitations
    .delete({ where: { id: invitationId } })
    .then(() => undefined);
}

export function findExistingInvitation(workspaceId: string, email: string) {
  return prisma.workspace_invitations.findFirst({
    where: {
      workspace_id: workspaceId,
      email: email.trim().toLowerCase(),
      status: INVITATION_STATUS.PENDING,
    },
    select: { id: true },
  });
}

export async function findWorkspaceMemberByEmail(workspaceId: string, email: string) {
  const user = await prisma.users.findUnique({
    where: { email: email.trim().toLowerCase() },
    select: { id: true },
  });

  if (!user) return null;

  return prisma.workspace_member.findFirst({
    where: { workspace_id: workspaceId, user_id: user.id },
  });
}

export function findWorkspaceMember(workspaceId: string, userId: string) {
  return prisma.workspace_member.findFirst({
    where: { workspace_id: workspaceId, user_id: userId },
    select: { role: true },
  });
}

export function getWorkspaceEmailInfo(workspaceId: string) {
  return prisma.workspaces.findUnique({
    where: { id: workspaceId },
    select: { name: true },
  });
}

export function getInviterEmailInfo(userId: string) {
  return prisma.users.findUnique({
    where: { id: userId },
    select: { first_name: true, last_name: true, email: true },
  });
}

export async function getWorkspaceUserCapacity(workspaceId: string) {
  return prisma.workspaces.findUnique({
    where: { id: workspaceId },
    select: {
      subscription: {
        select: {
          plan: {
            select: {
              max_users: true,
            },
          },
        },
      },
      _count: {
        select: {
          members: true,
          invitations: {
            where: {
              status: INVITATION_STATUS.PENDING,
            },
          },
        },
      },
    },
  });
}