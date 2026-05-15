import prisma from '../../../../../../config/prisma_client';

export const findFileById = async (fileId: string, workspaceId: string) => {
  return prisma.files.findFirst({
    where: {
      id: fileId,
      workspace_id: workspaceId,
    },
  });
};

export const getFileAssetsByFileId = async (fileId: string, workspaceId: string) => {
  return prisma.file_assets.findMany({
    where: {
      file_id: fileId,
      workspace_id: workspaceId,
    },
    orderBy: {
      created_at: 'desc',
    },
  });
};
