import { toUserTimezoneISO } from '../../../../../../utils/';
import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, KANBAN_TASKS_MESSAGES } from '../../../../../../constants';
import { findTaskById, findTimezoneByUserId } from '../data/get.repository';
import type { GetByIdResponse } from '../domain/get.payload';

export async function getService(
  taskId: string,
  workspaceId: string,
  userId: string,
): Promise<GetByIdResponse> {
  const [task, prefs] = await Promise.all([
    findTaskById(taskId, workspaceId),
    findTimezoneByUserId(userId),
  ]);

  if (!task) {
    throw new AppError(KANBAN_TASKS_MESSAGES.TASK_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  const tz = prefs?.timezone ?? undefined;

  return {
    id: task.id,
    title: task.title ?? '',
    description: task.description,
    position: task.position,
    priority: task.priority as 'high' | 'medium' | 'low' | 'critical',
    due_date: task.due_date ? toUserTimezoneISO(task.due_date, tz) : null,
    start_date: task.start_date ? toUserTimezoneISO(task.start_date, tz) : null,
    created_at: toUserTimezoneISO(task.created_at, tz),
    updated_at: toUserTimezoneISO(task.updated_at, tz),
    parent_id: task.parent_id ?? null,
    parent: task.parent
      ? {
          title: task.parent.title ?? '',
        }
      : null,
    children_count: task._count?.children ?? 0,
    column: {
      id: task.column.id,
      position: task.column.position,
    },
    case_id: task.case?.id ?? undefined,
    assigned_to: task.assigned_to
      ? {
          id: task.assigned_to.user.id,
          first_name: task.assigned_to.user.first_name,
          last_name: task.assigned_to.user.last_name,
          profile_image: task.assigned_to.user.profile_image ?? null,
        }
      : null,
    tags: (task.tags ?? []).map((l) => ({
      id: l.tag.id,
      name: l.tag.name,
      color: l.tag.color,
    })),
    subtasks: (task.children ?? []).map((child) => ({
      id: child.id,
      title: child.title ?? '',
      description: child.description,
      position: child.position,
      priority: child.priority as 'high' | 'medium' | 'low' | 'critical',
      due_date: child.due_date ? toUserTimezoneISO(child.due_date, tz) : null,
      start_date: child.start_date ? toUserTimezoneISO(child.start_date, tz) : null,
      created_at: toUserTimezoneISO(child.created_at, tz),
      updated_at: toUserTimezoneISO(child.updated_at, tz),
      parent_id: child.parent_id ?? null,
      case_id: child.case?.id ?? undefined,
      children_count: child._count?.children ?? 0,
      assigned_to: child.assigned_to
        ? {
            id: child.assigned_to.user.id,
            first_name: child.assigned_to.user.first_name,
            last_name: child.assigned_to.user.last_name,
            profile_image: child.assigned_to.user.profile_image ?? null,
          }
        : null,

      tags: (child.tags ?? []).map((l) => ({
        id: l.tag.id,
        name: l.tag.name,
        color: l.tag.color,
      })),
    })),
    attachments: (task.task_folder?.file_folders ?? [])
      .filter((ff) => {
        const file = ff.file as unknown as { task_message_attachments?: unknown[] };
        return !file.task_message_attachments || file.task_message_attachments.length === 0;
      })
      .map((ff) => ({
        id: ff.file.id,
        name: ff.file.name,
        mime_type: ff.file.mime_type,
        size: ff.file.size,
        archived: ff.file.archived,
        created_at: toUserTimezoneISO(ff.file.created_at, tz),
        updated_at: toUserTimezoneISO(ff.file.updated_at, tz),
        added_at: toUserTimezoneISO(ff.added_at, tz),
      })),
    folder_id: task.task_folder?.id ?? undefined,
    attachments_folder_id: task.task_folder?.id ?? undefined,
  };
}
