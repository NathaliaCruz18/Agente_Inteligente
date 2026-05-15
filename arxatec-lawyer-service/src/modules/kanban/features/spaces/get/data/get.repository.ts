import prisma from '../../../../../../config/prisma_client';

export function findById(id: string, workspaceId: string) {
  return prisma.spaces.findFirst({
    where: { id, workspace_id: workspaceId },
    select: {
      id: true,
      name: true,
      icon: true,
      created_at: true,
      updated_at: true,
    },
  });
}
