import prisma from '../../../../../../config/prisma_client';

export async function getFolderById(folderId: string, workspaceId: string) {
  return prisma.folders.findFirst({
    where: {
      id: folderId,
      workspace_id: workspaceId,
      archived: false,
    },
    include: {
      children: {
        where: {
          archived: false,
        },
      },
      file_folders: {
        include: {
          file: true,
        },
      },
    },
  });
}
