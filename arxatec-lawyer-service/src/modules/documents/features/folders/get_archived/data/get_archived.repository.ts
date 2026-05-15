import prisma from '../../../../../../config/prisma_client';

export const findFolderById = (folderId: string, workspaceId: string) => {
  return prisma.folders.findFirst({
    where: {
      id: folderId,
      workspace_id: workspaceId,
      archived: true,
    },
  });
};

export const findChildFolders = (parentId: string, workspaceId: string, search?: string) => {
  return prisma.folders.findMany({
    where: {
      parent_id: parentId,
      workspace_id: workspaceId,
      archived: true,
      name: search ? { contains: search, mode: 'insensitive' } : undefined,
    },
    orderBy: {
      name: 'asc',
    },
  });
};

export const findFileByFolderId = (folderId: string) => {
  return prisma.file_folders.findMany({
    where: {
      folder_id: folderId,
    },
    select: {
      file_id: true,
    },
  });
};

export const findFilesByIds = (fileIds: string[], search?: string, mimeTypes?: string[], workspaceId?: string) => {
  return prisma.files.findMany({
    where: {
      id: {
        in: fileIds,
      },
      workspace_id: workspaceId,
      archived: true,
      name: search ? { contains: search, mode: 'insensitive' } : undefined,
      mime_type: mimeTypes && mimeTypes.length > 0 ? { in: mimeTypes } : undefined,
    },
  });
};

export const findArchivedFolders = (workspaceId: string, search?: string) => {
  return prisma.folders.findMany({
    where: {
      parent_id: null,
      workspace_id: workspaceId,
      archived: true,
      name: search ? { contains: search, mode: 'insensitive' } : undefined,
    },
    orderBy: {
      name: 'asc',
    },
  });
};

export const findArchivedFiles = (workspaceId: string, search?: string, mimeTypes?: string[]) => {
  return prisma.files.findMany({
    where: {
      workspace_id: workspaceId,
      archived: true,
      NOT: {
        file_folders: {
          some: {
            folder: {
              archived: true,
            },
          },
        },
      },
      name: search ? { contains: search, mode: 'insensitive' } : undefined,
      mime_type: mimeTypes && mimeTypes.length > 0 ? { in: mimeTypes } : undefined,
    },
    orderBy: {
      name: 'asc',
    },
  });
};
