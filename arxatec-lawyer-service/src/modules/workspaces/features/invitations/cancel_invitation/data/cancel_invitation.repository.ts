import prisma from '../../../../../../config/prisma_client';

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

export function findWorkspaceMember(workspaceId: string, userId: string) {
  return prisma.workspace_member.findFirst({
    where: {
      workspace_id: workspaceId,
      user_id: userId,
    },
    select: {
      role: true,
    },
  });
}
