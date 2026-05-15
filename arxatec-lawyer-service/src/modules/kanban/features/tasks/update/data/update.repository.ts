import prisma from '../../../../../../config/prisma_client';
import {
  checkDuplicateFolderName,
  updateFolderName,
} from '../../../../../documents/features/folders/change_name/data/change_name.repository';
import {
  buildTaskAttachmentsFolderName,
  taskAttachmentsFolderNameWithFallback,
} from '../../utils/task_folder_name';
import { AppError } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

export async function updateTask(input: {
  id: string;
  title?: string;
  description?: string | null;
  start_date?: Date | null;
  due_date?: Date | null;
  case_id?: string | null;
  column_id?: string;
  position?: number;
  assigned_to_user_id?: string | null;
  priority?: 'high' | 'medium' | 'low' | 'critical';
}): Promise<void> {
  const data: Record<string, unknown> = {};

  if (input.title !== undefined) data.title = input.title;
  if (input.description !== undefined) data.description = input.description;
  if (input.start_date !== undefined) data.start_date = input.start_date;
  if (input.due_date !== undefined) data.due_date = input.due_date;
  if (input.case_id !== undefined) data.case_id = input.case_id;

  if (input.column_id !== undefined) data.column_id = input.column_id;
  if (input.position !== undefined) data.position = input.position;
  if (input.assigned_to_user_id !== undefined) data.assigned_to_user_id = input.assigned_to_user_id;
  if (input.priority !== undefined) data.priority = input.priority;

  data.is_draft = false;
  await prisma.tasks.update({
    where: { id: input.id },
    data,
    select: { id: true },
  });
}

export async function validateCaseBelongsToWorkspace(
  case_id: string,
  workspace_id: string,
): Promise<boolean> {
  const found = await prisma.cases.findFirst({
    where: { id: case_id, workspace_id },
    select: { id: true },
  });

  return found !== null;
}

export async function getColumnById(
  column_id: string,
  workspace_id: string,
): Promise<{ tasks: { id: string }[]; space_id: string } | null> {
  return prisma.task_columns.findFirst({
    where: {
      id: column_id,
      space: { workspace_id },
    },
    select: {
      space_id: true,
      tasks: {
        where: { parent_id: null },
        select: { id: true },
      },
    },
  });
}

export async function countValidTagsInSpace(tag_ids: string[], space_id: string): Promise<number> {
  if (tag_ids.length === 0) return 0;

  return prisma.task_tags.count({
    where: {
      id: { in: tag_ids },
      space_id,
    },
  });
}

export async function replaceTaskTags(task_id: string, tag_ids: string[]): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.task_tag_links.deleteMany({
      where: { task_id },
    });

    if (tag_ids.length > 0) {
      await tx.task_tag_links.createMany({
        data: tag_ids.map((tag_id) => ({ task_id, tag_id })),
        skipDuplicates: true,
      });
    }
  });
}

export async function getTaskById(
  id: string,
  workspace_id: string,
): Promise<{ id: string; parent_id: string | null; column_id: string } | null> {
  return prisma.tasks.findFirst({
    where: {
      id,
      column: {
        space: { workspace_id },
      },
    },
    select: {
      id: true,
      parent_id: true,
      column_id: true,
    },
  });
}

export async function getDescendantIds(root_id: string, workspace_id: string): Promise<string[]> {
  const descendants: string[] = [];
  let frontier: string[] = [root_id];

  while (frontier.length > 0) {
    const children = await prisma.tasks.findMany({
      where: {
        parent_id: { in: frontier },
        column: { space: { workspace_id } },
      },
      select: { id: true },
    });

    const ids = children.map((c) => c.id);
    if (ids.length === 0) break;

    descendants.push(...ids);
    frontier = ids;
  }

  return descendants;
}

export async function updateTasksColumn(task_ids: string[], column_id: string): Promise<void> {
  if (task_ids.length === 0) return;

  await prisma.tasks.updateMany({
    where: { id: { in: task_ids } },
    data: { column_id },
  });
}

export function findTimezoneByUserId(userId: string) {
  return prisma.preferences.findUnique({
    where: { user_id: userId },
    select: { timezone: true },
  });
}

export async function getTaskContextForAttachmentsFolder(
  taskId: string,
  workspaceId: string,
): Promise<{ title: string | null; columnTitle: string; spaceTitle: string } | null> {
  const row = await prisma.tasks.findFirst({
    where: {
      id: taskId,
      column: { space: { workspace_id: workspaceId } },
    },
    select: {
      title: true,
      column: {
        select: {
          title: true,
          space: { select: { name: true } },
        },
      },
    },
  });
  if (!row) return null;
  return {
    title: row.title,
    columnTitle: row.column.title,
    spaceTitle: row.column.space.name,
  };
}

/** Sincroniza el nombre de la carpeta de adjuntos con título de tarea, columna y espacio (convención create_draft). */
export async function syncTaskRootFolderName(taskId: string, workspaceId: string): Promise<void> {
  const ctx = await getTaskContextForAttachmentsFolder(taskId, workspaceId);
  if (!ctx) return;

  const folder = await prisma.folders.findFirst({
    where: { task_id: taskId, workspace_id: workspaceId },
    select: { id: true, parent_id: true },
  });
  if (!folder) return;

  const baseName = buildTaskAttachmentsFolderName({
    taskTitle: ctx.title,
    columnTitle: ctx.columnTitle,
    spaceTitle: ctx.spaceTitle,
  });

  let newName = baseName;
  const dup = await checkDuplicateFolderName(workspaceId, folder.parent_id, newName, folder.id);
  if (dup) {
    newName = taskAttachmentsFolderNameWithFallback(baseName, taskId, true);
    const dupAfterSuffix = await checkDuplicateFolderName(
      workspaceId,
      folder.parent_id,
      newName,
      folder.id,
    );
    if (dupAfterSuffix) {
      throw new AppError(
        DOCUMENTS_FOLDERS_MESSAGES.DUPLICATE_FOLDER_NAME_ERROR,
        HttpStatusCodes.CONFLICT.code,
      );
    }
  }

  await updateFolderName(folder.id, newName);
}
