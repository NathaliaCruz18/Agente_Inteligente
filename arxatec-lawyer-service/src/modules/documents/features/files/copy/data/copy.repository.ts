import prisma from '../../../../../../config/prisma_client';
import { toPrismaModuleFile } from '../../../../../../infrastructure';
import type { PersistedModuleFiles } from '../../../../../../types';

export const findFolderForCopy = async (folderId: string, workspaceId: string) => {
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
      module: true,
    },
  });
};

export const findWorkspaceFolderForTreeCopy = async (folderId: string, workspaceId: string) => {
  return prisma.folders.findFirst({
    where: {
      id: folderId,
      workspace_id: workspaceId,
      archived: false,
    },
    select: {
      id: true,
      name: true,
      parent_id: true,
      workspace_id: true,
      cases_id: true,
      module: true,
    },
  });
};

export const listChildFoldersForTreeCopy = async (parentId: string, workspaceId: string) => {
  return prisma.folders.findMany({
    where: {
      parent_id: parentId,
      workspace_id: workspaceId,
      archived: false,
    },
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  });
};

export const listFileIdsInFolderForCopy = async (folderId: string, workspaceId: string) => {
  const links = await prisma.file_folders.findMany({
    where: { folder_id: folderId },
    select: { file_id: true },
  });
  if (links.length === 0) return [];
  return prisma.files.findMany({
    where: {
      id: { in: links.map((l) => l.file_id) },
      workspace_id: workspaceId,
      archived: false,
    },
    select: { id: true },
  });
};

export async function sumFileSizesInFolderTree(
  folderId: string,
  workspaceId: string,
): Promise<bigint> {
  let total = BigInt(0);
  const files = await prisma.files.findMany({
    where: {
      workspace_id: workspaceId,
      archived: false,
      file_folders: { some: { folder_id: folderId } },
    },
    select: { size: true },
  });
  for (const f of files) {
    total += BigInt(f.size ?? 0);
  }
  const children = await prisma.folders.findMany({
    where: { parent_id: folderId, workspace_id: workspaceId, archived: false },
    select: { id: true },
  });
  for (const c of children) {
    total += await sumFileSizesInFolderTree(c.id, workspaceId);
  }
  return total;
}

/** True si `candidateId` es `ancestorId` o un descendiente de `ancestorId`. */
export async function isFolderOrDescendantOf(
  workspaceId: string,
  ancestorId: string,
  candidateId: string,
): Promise<boolean> {
  let current: string | null = candidateId;
  while (current) {
    if (current === ancestorId) return true;
    const row: { parent_id: string | null } | null = await prisma.folders.findFirst({
      where: { id: current, workspace_id: workspaceId, archived: false },
      select: { parent_id: true },
    });
    current = row?.parent_id ?? null;
  }
  return false;
}

export const folderNameExistsUnderParent = async (
  workspaceId: string,
  parentId: string,
  name: string,
) => {
  const existing = await prisma.folders.findFirst({
    where: {
      workspace_id: workspaceId,
      parent_id: parentId,
      name,
      archived: false,
    },
    select: { id: true },
  });
  return existing !== null;
};

export const findFileByIdForCopy = async (fileId: string, workspaceId: string) => {
  return prisma.files.findFirst({
    where: {
      id: fileId,
      workspace_id: workspaceId,
      archived: false,
    },
  });
};

export const createFolderRecordForCopy = async (
  name: string,
  workspaceId: string,
  parentId: string,
  module: PersistedModuleFiles,
  casesId: string | null,
) => {
  return prisma.folders.create({
    data: {
      name,
      workspace_id: workspaceId,
      parent_id: parentId,
      module: toPrismaModuleFile(module),
      cases_id: casesId,
    },
    select: { id: true, name: true },
  });
};
