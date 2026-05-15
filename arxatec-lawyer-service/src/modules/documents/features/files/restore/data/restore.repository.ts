import prisma from '../../../../../../config/prisma_client';

export const findFileById = async (fileId: string, workspaceId: string) => {
  return prisma.files.findFirst({
    where: {
      id: fileId,
      workspace_id: workspaceId,
    },
    select: {
      id: true,
      workspace_id: true,
      archived: true,
    },
  });
};

export const restoreFile = async (fileId: string) => {
  return prisma.files.update({
    where: {
      id: fileId,
    },
    data: {
      archived: false,
      updated_at: new Date(),
    },
  });
};
