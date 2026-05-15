import prisma from '../../../../../../config/prisma_client';
import { ModuleFiles, MODULES_FILES } from '../../../../../../types';
import { toPrismaModuleFile } from '../../../../../../infrastructure/mappers/documents';

export const findFolderById = (folderId: string, workspaceId: string) => {
  return prisma.folders.findFirst({
    where: {
      id: folderId,
      workspace_id: workspaceId,
      archived: false,
    },
  });
};

export const findChildFolders = (parentId: string, workspaceId: string, search?: string) => {
  return prisma.folders.findMany({
    where: {
      parent_id: parentId,
      workspace_id: workspaceId,
      archived: false,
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

export const findFilesByIds = (
  fileIds: string[],
  search?: string,
  mimeTypes?: string[],
  workspaceId?: string,
) => {
  return prisma.files.findMany({
    where: {
      id: {
        in: fileIds,
      },
      workspace_id: workspaceId,
      archived: false,
      name: search ? { contains: search, mode: 'insensitive' } : undefined,
      mime_type: mimeTypes && mimeTypes.length > 0 ? { in: mimeTypes } : undefined,
    },
  });
};

export const findFolderWithoutParent = (
  workspaceId: string,
  search?: string,
  module: ModuleFiles = MODULES_FILES.UNIT,
) => {
  const isTrash = module === MODULES_FILES.TRASH;

  return prisma.folders.findMany({
    where: {
      parent_id: null,
      workspace_id: workspaceId,
      archived: isTrash,
      module: isTrash ? undefined : toPrismaModuleFile(module),
      name: search ? { contains: search, mode: 'insensitive' } : undefined,
    },
    orderBy: {
      name: 'asc',
    },
  });
};

export const findFilesWithoutFolder = (
  workspaceId: string,
  search?: string,
  mimeTypes?: string[],
  module: ModuleFiles = MODULES_FILES.UNIT,
) => {
  const isTrash = module === MODULES_FILES.TRASH;

  return prisma.files.findMany({
    where: {
      workspace_id: workspaceId,
      archived: isTrash,
      module: isTrash ? undefined : toPrismaModuleFile(module),
      file_folders: {
        none: {},
      },
      name: search ? { contains: search, mode: 'insensitive' } : undefined,
      mime_type: mimeTypes && mimeTypes.length > 0 ? { in: mimeTypes } : undefined,
    },
    orderBy: {
      name: 'asc',
    },
  });
};
