import prisma from '../../../../../../config/prisma_client';
import { toPrismaModuleFile } from '../../../../../../infrastructure';
import { ModuleFiles, MODULES_FILES } from '../../../../../../types';

export const findTaskForAttachments = async (taskId: string, workspaceId: string) => {
  return prisma.tasks.findFirst({
    where: {
      id: taskId,
      column: { space: { workspace_id: workspaceId } },
    },
    select: {
      id: true,
      parent_id: true,
      case_id: true,
      title: true,
    },
  });
};

export const findFolderByTaskId = async (taskId: string, workspaceId: string) => {
  return prisma.folders.findFirst({
    where: {
      task_id: taskId,
      workspace_id: workspaceId,
      archived: false,
    },
    select: { id: true },
  });
};

export const setFolderTaskId = async (folderId: string, taskId: string) => {
  return prisma.folders.update({
    where: { id: folderId },
    data: { task_id: taskId },
    select: { id: true },
  });
};

export const findFolderByName = async (
  workspaceId: string,
  name: string,
  parentId: string | null,
  module: ModuleFiles,
) => {
  return prisma.folders.findFirst({
    where: {
      workspace_id: workspaceId,
      name,
      parent_id: parentId,
      module: toPrismaModuleFile(module),
      archived: false,
    },
    select: { id: true },
  });
};

export const createFolder = async (
  workspaceId: string,
  name: string,
  parentId: string | null,
  module: ModuleFiles,
) => {
  return prisma.folders.create({
    data: {
      workspace_id: workspaceId,
      name,
      parent_id: parentId,
      module: toPrismaModuleFile(module),
    },
    select: { id: true },
  });
};

export const getOrCreateFolder = async (
  workspaceId: string,
  name: string,
  parentId: string | null,
  module: ModuleFiles,
) => {
  const found = await findFolderByName(workspaceId, name, parentId, module);
  if (found) return found;

  try {
    return await createFolder(workspaceId, name, parentId, module);
  } catch {
    // por si chocó el @@unique por concurrencia
    const again = await findFolderByName(workspaceId, name, parentId, module);
    if (again) return again;
    throw new Error('FOLDER_CREATE_FAILED');
  }
};

export const createFile = async (
  name: string,
  workspaceId: string,
  mimeType: string,
  size: number,
  key: string,
  module: ModuleFiles,
  caseId?: string | null,
) => {
  return prisma.files.create({
    data: {
      name,
      workspace_id: workspaceId,
      mime_type: mimeType,
      size,
      key,
      module: toPrismaModuleFile(module),
      cases_id: caseId ?? null,
    },
    select: { id: true },
  });
};

export const createFileFolder = async (fileId: string, folderId: string) => {
  return prisma.file_folders.create({
    data: { file_id: fileId, folder_id: folderId },
    select: { id: true },
  });
};

export const findFileByNameInFolder = async (
  workspaceId: string,
  name: string,
  folderId: string,
  module: ModuleFiles = MODULES_FILES.TASKS,
) => {
  return prisma.files.findFirst({
    where: {
      workspace_id: workspaceId,
      name,
      module: toPrismaModuleFile(module),
      file_folders: { some: { folder_id: folderId } },
    },
    select: { id: true },
  });
};

export const getWorkspaceStorage = async (workspaceId: string) => {
  return prisma.workspaces.findUnique({
    where: { id: workspaceId },
    select: { storage_used: true, storage_limit: true },
  });
};

export const incrementWorkspaceStorage = async (workspaceId: string, size: number) => {
  return prisma.workspaces.update({
    where: { id: workspaceId },
    data: { storage_used: { increment: size } },
    select: { id: true },
  });
};

export const saveTranscription = async (fileId: string, content: string) => {
  return prisma.files_transcription.create({
    data: {
      file_id: fileId,
      content,
    },
  });
};
