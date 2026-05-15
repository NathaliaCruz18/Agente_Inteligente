import prisma from '../../../../../../config/prisma_client';

export function findWorkspaceMember(workspaceId: string, userId: string) {
  return prisma.workspace_member.findFirst({
    where: {
      workspace_id: workspaceId,
      user_id: userId,
    },
    select: {
      id: true,
      role: true,
    },
  });
}

export function deleteWorkspaceMember(memberId: string) {
  return prisma.workspace_member.delete({
    where: { id: memberId },
    select: { id: true },
  });
}
