import prisma from '../../../../../../config/prisma_client';
import type { PrismaTransactionClient } from '../../../../../../infrastructure/prisma';
import { toPrismaModuleFile } from '../../../../../../infrastructure/mappers/documents';
import type { ModuleFiles } from '../../../../../../types';

export function findSpaceInWorkspace(space_id: string, workspace_id: string) {
  return prisma.spaces.findFirst({
    where: { id: space_id, workspace_id },
    select: { id: true, name: true },
  });
}

export function findFirstColumnInSpace(space_id: string, workspace_id: string) {
  return prisma.task_columns.findFirst({
    where: {
      space_id,
      space: { workspace_id },
    },
    orderBy: { position: 'asc' },
    select: { id: true, title: true },
  });
}

export function countRootTasksByColumnId(column_id: string) {
  return prisma.tasks.count({
    where: { column_id, parent_id: null },
  });
}

export function createDraftTaskRow(
  tx: PrismaTransactionClient,
  params: { column_id: string; position: number },
) {
  return tx.tasks.create({
    data: {
      title: '',
      is_draft: true,
      position: params.position,
      column_id: params.column_id,
      parent_id: null,
    },
    select: { id: true },
  });
}

export function createFolderRow(
  tx: PrismaTransactionClient,
  params: { workspace_id: string; name: string; module: ModuleFiles },
) {
  return tx.folders.create({
    data: {
      workspace_id: params.workspace_id,
      name: params.name,
      parent_id: null,
      module: toPrismaModuleFile(params.module),
    },
    select: { id: true },
  });
}

export function persistDraftTaskWithAttachmentsFolder(params: {
  workspace_id: string;
  column_id: string;
  position: number;
  module: ModuleFiles;
  buildAttachmentsFolderName: (taskId: string) => string;
}) {
  return prisma.$transaction(async (tx) => {
    const task = await createDraftTaskRow(tx, {
      column_id: params.column_id,
      position: params.position,
    });

    const baseName = params.buildAttachmentsFolderName(task.id);

    const duplicate = await tx.folders.findFirst({
      where: {
        workspace_id: params.workspace_id,
        parent_id: null,
        name: baseName,
        archived: false,
      },
      select: { id: true },
    });

    const folderName = duplicate ? `${baseName} — ${task.id}` : baseName;

    const folder = await createFolderRow(tx, {
      workspace_id: params.workspace_id,
      name: folderName,
      module: params.module,
    });

    await tx.folders.update({
      where: { id: folder.id },
      data: { task_id: task.id },
    });

    return { task_id: task.id, folder_id: folder.id };
  });
}