import prisma from '../../../../../../config/prisma_client';
import { toPrismaModuleFile } from '../../../../../../infrastructure';
import type { PrismaJsonInput } from '../../../../../../infrastructure/prisma';
import {
  FILE_PROCESSING_STATUSES,
  type FileProcessingStatus,
} from '../../../../../../infrastructure/queues/file_processing/constants';
import { MODULES_FILES, type PersistedModuleFiles } from '../../../../../../types';

const FILE_LOOKUP_SELECT = {
  id: true,
  name: true,
  key: true,
  size: true,
  mime_type: true,
  cases_id: true,
} as const;

const FILE_MUTATION_SELECT = {
  ...FILE_LOOKUP_SELECT,
  processing_status: true,
  processing_metadata: true,
} as const;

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
      cases_id: true,
    },
  });
};

/** Walks folder → parent chain until a `cases_id` is found (handles legacy or partial rows). */
export async function resolveCaseIdForFolder(
  folderId: string,
  workspaceId: string,
): Promise<string | undefined> {
  let currentId: string | null = folderId;
  const visited = new Set<string>();

  while (currentId) {
    if (visited.has(currentId)) break;
    visited.add(currentId);

    const folderRow: {
      cases_id: string | null;
      parent_id: string | null;
    } | null = await prisma.folders.findFirst({
      where: {
        id: currentId,
        workspace_id: workspaceId,
        archived: false,
      },
      select: { cases_id: true, parent_id: true },
    });

    if (!folderRow) return undefined;
    if (folderRow.cases_id) return folderRow.cases_id;

    currentId = folderRow.parent_id;
  }

  return undefined;
}

interface CreateFileParams {
  name: string;
  workspaceId: string;
  mimeType: string;
  size: number;
  key: string;
  module: PersistedModuleFiles;
  caseId?: string;
  processing_status?: FileProcessingStatus;
  processing_metadata?: PrismaJsonInput;
}

export const createFile = async ({
  name,
  workspaceId,
  mimeType,
  size,
  key,
  module,
  caseId,
  processing_status = FILE_PROCESSING_STATUSES.QUEUED,
  processing_metadata,
}: CreateFileParams) => {
  return prisma.files.create({
    data: {
      name,
      workspace_id: workspaceId,
      mime_type: mimeType,
      size,
      key,
      module: toPrismaModuleFile(module),
      cases_id: caseId,
      processing_status,
      ...(processing_metadata !== undefined ? { processing_metadata } : {}),
    },
    select: FILE_MUTATION_SELECT,
  });
};

export const createFileFolder = (fileId: string, folderId: string) => {
  return prisma.file_folders.create({
    data: {
      file_id: fileId,
      folder_id: folderId,
    },
  });
};

export const findFileByName = async (
  workspaceId: string,
  name: string,
  folderId?: string,
  module: PersistedModuleFiles = MODULES_FILES.UNIT,
) => {
  if (folderId) {
    return prisma.files.findFirst({
      where: {
        workspace_id: workspaceId,
        name,
        archived: false,
        file_folders: {
          some: {
            folder_id: folderId,
          },
        },
      },
      select: FILE_LOOKUP_SELECT,
    });
  }

  return prisma.files.findFirst({
    where: {
      workspace_id: workspaceId,
      name,
      archived: false,
      module: toPrismaModuleFile(module),
      file_folders: {
        none: {},
      },
    },
    select: FILE_LOOKUP_SELECT,
  });
};

export const getWorkspaceStorage = async (workspaceId: string) => {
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

export const findFileById = async (fileId: string, workspaceId: string) => {
  return prisma.files.findFirst({
    where: {
      id: fileId,
      workspace_id: workspaceId,
      archived: false,
    },
    select: FILE_LOOKUP_SELECT,
  });
};

interface UpdateFileParams {
  key?: string;
  size?: number;
  mime_type?: string;
  name?: string;
  processing_status?: FileProcessingStatus;
  processing_metadata?: PrismaJsonInput;
}

export const updateFile = async (fileId: string, data: UpdateFileParams) => {
  return prisma.files.update({
    where: { id: fileId },
    data,
    select: FILE_MUTATION_SELECT,
  });
};

export const incrementWorkspaceStorage = async (
  workspaceId: string,
  size: number,
) => {
  return prisma.workspaces.update({
    where: { id: workspaceId },
    data: {
      storage_used: {
        increment: size,
      },
    },
    select: {
      id: true,
      storage_used: true,
    },
  });
};