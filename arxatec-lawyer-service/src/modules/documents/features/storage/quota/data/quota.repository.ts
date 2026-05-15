import prisma from '../../../../../../config/prisma_client';

export const getWorkspaceStorageInfo = async (workspaceId: string) => {
  return prisma.workspaces.findUnique({
    where: { id: workspaceId },
    select: {
      storage_used: true,
      subscription: {
        select: {
          plan: {
            select: {
              storage_limit: true,
            },
          },
        },
      },
    },
  });
};