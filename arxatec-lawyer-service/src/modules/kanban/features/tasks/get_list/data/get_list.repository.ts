import prisma from '../../../../../../config/prisma_client';
import type { TaskDetail } from '../../../../../../types';

export async function validateColumnBelongsToWorkspace(
  column_id: string,
  workspace_id: string,
): Promise<boolean> {
  const found = await prisma.task_columns.findFirst({
    where: {
      id: column_id,
      space: { workspace_id },
    },
    select: { id: true },
  });

  return found !== null;
}

export async function validateTaskExistsInColumn(
  task_id: string,
  column_id: string,
): Promise<boolean> {
  const found = await prisma.tasks.findFirst({
    where: { id: task_id, column_id },
    select: { id: true },
  });

  return found !== null;
}

function buildWhere(column_id: string, filters: { search?: string; parent_id?: string | null }) {
  const search = filters.search?.trim();
  const parentId = filters.parent_id ?? null;

  return {
    column_id,
    parent_id: parentId,
    ...(parentId === null ? { is_draft: false } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' as const } },
            { description: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };
}

export async function countTasks(
  column_id: string,
  filters: { search?: string; parent_id?: string | null },
): Promise<number> {
  return prisma.tasks.count({
    where: buildWhere(column_id, filters),
  });
}

export async function findTasks(
  column_id: string,
  filters: { search?: string; parent_id?: string | null },
  skip: number,
  take: number,
): Promise<TaskDetail[]> {
  const rows = await prisma.tasks.findMany({
    where: buildWhere(column_id, filters),
    orderBy: [{ position: 'asc' }, { created_at: 'asc' }],
    skip,
    take,
    select: {
      id: true,
      title: true,
      position: true,
      priority: true,
      description: true,
      due_date: true,
      created_at: true,
      updated_at: true,
      case_id: true,
      assigned_to: {
        select: {
          user: {
            select: {
              id: true,
              first_name: true,
              last_name: true,
              profile_image: true,
            },
          },
        },
      },
      tags: {
        select: {
          tag: {
            select: {
              id: true,
              name: true,
              color: true,
            },
          },
        },
      },
    },
  });

  return rows.map((r) => ({
    id: r.id,
    title: r.title ?? "",
    position: r.position,
    priority: r.priority as 'high' | 'medium' | 'low' | 'critical',
    description: r.description,
    due_date: r.due_date,
    created_at: r.created_at,
    updated_at: r.updated_at,
    case_id: r.case_id,
    assigned_to: r.assigned_to
      ? {
          id: r.assigned_to.user.id,
          first_name: r.assigned_to.user.first_name,
          last_name: r.assigned_to.user.last_name,
          profile_image: r.assigned_to.user.profile_image ?? null,
        }
      : null,
    tags: r.tags.map((x) => ({
      id: x.tag.id,
      name: x.tag.name,
      color: x.tag.color,
    })),
  }));
}

export function findTimezoneByUserId(userId: string) {
  return prisma.preferences.findUnique({
    where: { user_id: userId },
    select: { timezone: true },
  });
}
