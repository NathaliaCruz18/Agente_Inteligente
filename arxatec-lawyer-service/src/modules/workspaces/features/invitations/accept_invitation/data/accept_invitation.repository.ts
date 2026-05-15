import prisma from '../../../../../../config/prisma_client';
import { InvitationStatus, WorkspaceRole } from '../../../../../../types';

export function findInvitationById(invitationId: string) {
  return prisma.workspace_invitations.findUnique({
    where: { id: invitationId },
    include: {
      workspace: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
}

export function deleteInvitation(invitationId: string) {
  return prisma.workspace_invitations.delete({
    where: { id: invitationId },
  });
}

export function updateInvitationStatus(invitationId: string, status: InvitationStatus) {
  return prisma.workspace_invitations.update({
    where: { id: invitationId },
    data: { status },
  });
}

export function createWorkspaceMember(workspaceId: string, userId: string, role: WorkspaceRole) {
  return prisma.workspace_member.create({
    data: {
      workspace_id: workspaceId,
      user_id: userId,
      role,
    },
  });
}

export function findWorkspaceMember(workspaceId: string, userId: string) {
  return prisma.workspace_member.findFirst({
    where: {
      workspace_id: workspaceId,
      user_id: userId,
    },
  });
}

export function countWorkspaceMembers(workspaceId: string): Promise<number> {
  return prisma.workspace_member.count({
    where: {
      workspace_id: workspaceId,
    },
  });
}