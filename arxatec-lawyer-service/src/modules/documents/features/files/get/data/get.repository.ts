import prisma from '../../../../../../config/prisma_client';

export const findFileById = async (fileId: string, workspaceId: string) => {
  return prisma.files.findFirst({
    where: {
      id: fileId,
      workspace_id: workspaceId,
    },
    select: {
      id: true,
      name: true,
      mime_type: true,
      size: true,
      key: true,
      starred: true,
      created_at: true,
      updated_at: true,
      workspace_id: true,
    },
  });
};
