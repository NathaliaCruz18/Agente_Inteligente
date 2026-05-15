import { AppError, Pagination, toUserTimezoneISO } from '../../../../../../utils';
import { KANBAN_TASKS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { GetListPayload, TaskListResponseItem } from '../domain/get_list.payload';

import {
  countTasks,
  findTasks,
  findTimezoneByUserId,
  validateColumnBelongsToWorkspace,
  validateTaskExistsInColumn,
} from '../data/get_list.repository';

export async function getListService(
  payload: GetListPayload,
  workspace_id: string,
  userId: string,
): Promise<TaskListResponseItem> {
  const columnOk = await validateColumnBelongsToWorkspace(payload.column_id, workspace_id);
  if (!columnOk) {
    throw new AppError(
      KANBAN_TASKS_MESSAGES.COLUMN_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  const parentId = payload.parent_id ?? null;

  if (parentId) {
    const parentOk = await validateTaskExistsInColumn(parentId, payload.column_id);
    if (!parentOk) {
      throw new AppError(
        KANBAN_TASKS_MESSAGES.PARENT_TASK_NOT_FOUND_ERROR,
        HttpStatusCodes.NOT_FOUND.code,
      );
    }
  }

  const { page, limit, skip } = Pagination.getPaginationParams(payload);

  const filters = {
    search: payload.search,
    parent_id: parentId,
  };

  const [total, tasks, prefs] = await Promise.all([
    countTasks(payload.column_id, filters),
    findTasks(payload.column_id, filters, skip, limit),
    findTimezoneByUserId(userId),
  ]);

  const tz = prefs?.timezone ?? undefined;
  const pagination = Pagination.buildPaginationMeta(total, page, limit);

  const tasksWithTz = tasks.map((t) => ({
    ...t,
    created_at: toUserTimezoneISO(t.created_at, tz),
    updated_at: toUserTimezoneISO(t.updated_at, tz),
    due_date: t.due_date ? toUserTimezoneISO(t.due_date, tz) : null,
    assigned_to: t.assigned_to
      ? {
          id: t.assigned_to.id,
          first_name: t.assigned_to.first_name,
          last_name: t.assigned_to.last_name,
          profile_image: t.assigned_to.profile_image ?? null,
        }
      : null,
  }));

  return { tasks: tasksWithTz, pagination };
}
