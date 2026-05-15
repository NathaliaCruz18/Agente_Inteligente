import prisma from '../../../../../../config/prisma_client';

export const findFileByIdForUrl = async (fileId: string, workspaceId: string) => {
  return prisma.files.findFirst({
    where: {
      id: fileId,
      workspace_id: workspaceId,
    },
    select: {
      id: true,
      key: true,
    },
  });
};
