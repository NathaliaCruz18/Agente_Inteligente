import prisma from '../../../../../../config/prisma_client';
import { toPrismaModuleFile } from '../../../../../../infrastructure/mappers/documents';
import type { ModuleFiles } from '../../../../../../types';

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

export async function validateUserIsWorkspaceMember(
  user_id: string,
  workspace_id: string,
): Promise<boolean> {
  const found = await prisma.workspace_member.findFirst({
    where: { user_id, workspace_id },
    select: { id: true },
  });

  return found !== null;
}

export async function getColumnById(
  column_id: string,
  workspace_id: string,
): Promise<{ tasks: { id: string }[]; space_id: string } | null> {
  const column = await prisma.task_columns.findFirst({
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

  return column;
}

export async function findColumnById(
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

export async function getTaskByIdInColumn(
  task_id: string,
  column_id: string,
): Promise<{ id: string; parent_id: string | null } | null> {
  return prisma.tasks.findFirst({
    where: { id: task_id, column_id },
    select: { id: true, parent_id: true },
  });
}

export async function countChildrenByParentId(parent_id: string): Promise<number> {
  return prisma.tasks.count({ where: { parent_id } });
}

export async function countValidTagsInSpace(
  tag_ids: string[],
  space_id: string,
): Promise<number> {
  if (tag_ids.length === 0) return 0;

  return prisma.task_tags.count({
    where: {
      id: { in: tag_ids },
      space_id,
    },
  });
}

export async function findTaskAttachmentsRootFolder(
  workspace_id: string,
  name: string,
  module: ModuleFiles,
) {
  return prisma.folders.findFirst({
    where: {
      workspace_id,
      name,
      parent_id: null,
      module: toPrismaModuleFile(module),
      archived: false,
    },
    select: { id: true },
  });
}

export async function createTaskAttachmentsRootFolder(
  workspace_id: string,
  name: string,
  module: ModuleFiles,
) {
  return prisma.folders.create({
    data: {
      workspace_id,
      name,
      parent_id: null,
      module: toPrismaModuleFile(module),
    },
    select: { id: true },
  });
}

export async function linkFolderToTask(folder_id: string, task_id: string) {
  return prisma.folders.update({
    where: { id: folder_id },
    data: { task_id },
    select: { id: true },
  });
}

export async function createTask(
  data: {
    title: string;
    description?: string | null;
    start_date?: Date | null;
    due_date?: Date | null;
    column_id: string;
    case_id?: string | null;
    parent_id?: string | null;
    assigned_to_user_id?: string | null;
    tag_ids?: string[];
    priority?: 'high' | 'medium' | 'low' | 'critical';
  },
  siblingsLength: number,
) {
  const nextPosition = siblingsLength + 1;

  return prisma.$transaction(async (tx) => {
    const created = await tx.tasks.create({
      data: {
        title: data.title,
        description: data.description ?? null,
        position: nextPosition,
        start_date: data.start_date ?? null,
        due_date: data.due_date ?? null,
        column_id: data.column_id,
        case_id: data.case_id ?? null,
        parent_id: data.parent_id ?? null,
        assigned_to_user_id: data.assigned_to_user_id ?? null,
        priority: data.priority,
      },
      select: { id: true },
    });

    const tag_ids = Array.isArray(data.tag_ids) ? data.tag_ids : [];
    if (tag_ids.length > 0) {
      await tx.task_tag_links.createMany({
        data: tag_ids.map((tag_id) => ({
          task_id: created.id,
          tag_id,
        })),
        skipDuplicates: true,
      });
    }

    return created;
  });
}

export function findTimezoneByUserId(userId: string) {
  return prisma.preferences.findUnique({
    where: { user_id: userId },
    select: { timezone: true },
  });
}