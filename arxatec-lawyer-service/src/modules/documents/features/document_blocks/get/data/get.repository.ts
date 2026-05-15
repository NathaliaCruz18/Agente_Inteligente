import prisma from '../../../../../../config/prisma_client';

export const findDocumentBlocksByFileId = async (fileId: string, workspaceId: string) => {
  return prisma.document_blocks.findFirst({
    where: {
      file_id: fileId,
      file: {
        workspace_id: workspaceId,
      },
    },
    orderBy: {
      version: 'desc',
    },
  });
};
