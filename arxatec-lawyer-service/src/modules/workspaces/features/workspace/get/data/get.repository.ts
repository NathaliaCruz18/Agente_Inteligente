import prisma from '../../../../../../config/prisma_client';

export function getWorkspaceById(workspaceId: string) {
  return prisma.workspaces.findUnique({
    where: { id: workspaceId },
    select: {
      id: true,
      public_id: true,
      name: true,
      created_at: true,
      updated_at: true,
      avatar: true,
      subscription: {
        select: {
          plan: {
            select: {
              code: true,
            },
          },
        },
      },
    },
  });
}