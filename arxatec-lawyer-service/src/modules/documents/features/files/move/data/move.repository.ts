import prisma from '../../../../../../config/prisma_client';

export const findFileById = async (fileId: string, workspaceId: string) => {
  return prisma.files.findFirst({
    where: {
      id: fileId,
      workspace_id: workspaceId,
      archived: false,
    },
    select: {
      id: true,
      name: true,
      workspace_id: true,
      file_folders: {
        select: {
          id: true,
          folder_id: true,
        },
      },
    },
  });
};

export const findFolderById = async (folderId: string, workspaceId: string) => {
  return prisma.folders.findFirst({
    where: {
      id: folderId,
      workspace_id: workspaceId,
      archived: false,
    },
    select: {
      id: true,
      workspace_id: true,
    },
  });
};

export const deleteFileFolder = async (fileFolderId: string) => {
  return prisma.file_folders.delete({
    where: {
      id: fileFolderId,
    },
  });
};

export const createFileFolder = async (fileId: string, folderId: string) => {
  return prisma.file_folders.create({
    data: {
      file_id: fileId,
      folder_id: folderId,
    },
  });
};

export const checkFileNameExistsInFolder = async (
  fileName: string,
  folderId: string | undefined,
  workspaceId: string,
  excludeFileId?: string,
) => {
  if (folderId) {
    // Check files in the specific folder
    const existingFile = await prisma.files.findFirst({
      where: {
        name: fileName,
        workspace_id: workspaceId,
        archived: false,
        id: excludeFileId ? { not: excludeFileId } : undefined,
        file_folders: {
          some: {
            folder_id: folderId,
          },
        },
      },
    });
    return !!existingFile;
  } else {
    // Check files in root (no folder)
    const existingFile = await prisma.files.findFirst({
      where: {
        name: fileName,
        workspace_id: workspaceId,
        archived: false,
        id: excludeFileId ? { not: excludeFileId } : undefined,
        file_folders: {
          none: {},
        },
      },
    });
    return !!existingFile;
  }
};

export const updateFileName = async (fileId: string, newName: string) => {
  return prisma.files.update({
    where: {
      id: fileId,
    },
    data: {
      name: newName,
    },
  });
};
