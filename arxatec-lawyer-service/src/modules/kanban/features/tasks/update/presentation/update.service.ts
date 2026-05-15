import { AppError } from '../../../../../../utils';
import { parseDateAsUserTimezoneUtc } from '../../../../../../utils/date';
import { KANBAN_TASKS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import {
  getColumnById,
  getTaskById,
  getDescendantIds,
  updateTasksColumn,
  updateTask,
  validateCaseBelongsToWorkspace,
  countValidTagsInSpace,
  replaceTaskTags,
  findTimezoneByUserId,
  syncTaskRootFolderName,
} from '../data/update.repository';
import type { UpdatePayload } from '../domain/update.payload';
import { uniqueIds } from '../utils';

export async function updateService(payload: UpdatePayload, workspace_id: string, userId: string) {
  const prefs = await findTimezoneByUserId(userId);
  const timezone = prefs?.timezone;

  const parseTaskDate = (date: Date | null | undefined): Date | null | undefined => {
    if (date === undefined) return undefined;
    if (date === null) return null;

    const datePart = date.toISOString().slice(0, 10);
    return parseDateAsUserTimezoneUtc(`${datePart}T00:00:00`, timezone);
  };

  const task = await getTaskById(payload.id, workspace_id);
  if (!task) {
    throw new AppError(KANBAN_TASKS_MESSAGES.TASK_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  const wantsMoveColumn = payload.column_id !== undefined && payload.column_id !== task.column_id;

  const hasMeaningfulUpdate =
    payload.title !== undefined ||
    payload.description !== undefined ||
    payload.start_date !== undefined ||
    payload.due_date !== undefined ||
    payload.case_id !== undefined ||
    payload.assigned_to_user_id !== undefined ||
    payload.position !== undefined ||
    wantsMoveColumn ||
    payload.tag_ids !== undefined ||
    payload.priority !== undefined;

  if (!hasMeaningfulUpdate) {
    throw new AppError(
      KANBAN_TASKS_MESSAGES.TASK_UPDATE_EMPTY_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  if (task.parent_id && wantsMoveColumn) {
    throw new AppError(
      KANBAN_TASKS_MESSAGES.SUBTASK_COLUMN_MOVE_FORBIDDEN_ERROR,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  if (payload.case_id !== undefined && payload.case_id !== null) {
    const ok = await validateCaseBelongsToWorkspace(payload.case_id, workspace_id);
    if (!ok) {
      throw new AppError(
        KANBAN_TASKS_MESSAGES.CASE_NOT_FOUND_ERROR,
        HttpStatusCodes.NOT_FOUND.code,
      );
    }
  }

  let new_column_id: string | undefined;
  let new_position: number | undefined;

  if (!task.parent_id && wantsMoveColumn && payload.column_id) {
    const column = await getColumnById(payload.column_id, workspace_id);
    if (!column) {
      throw new AppError(
        KANBAN_TASKS_MESSAGES.COLUMN_NOT_FOUND_ERROR,
        HttpStatusCodes.NOT_FOUND.code,
      );
    }

    new_column_id = payload.column_id;
    new_position = column.tasks.length + 1;

    const descendants = await getDescendantIds(payload.id, workspace_id);
    await updateTasksColumn(descendants, new_column_id);
  } else {
    if (payload.position !== undefined) {
      new_position = payload.position;
    }
  }

  const case_id: string | null | undefined =
    payload.case_id === undefined ? undefined : payload.case_id;

  const assigned_to_user_id: string | null | undefined =
    payload.assigned_to_user_id === undefined ? undefined : payload.assigned_to_user_id;

  const input = {
    id: payload.id,
    title: payload.title,
    description: payload.description,
    start_date: parseTaskDate(payload.start_date),
    due_date: parseTaskDate(payload.due_date),
    case_id,
    column_id: new_column_id,
    position: new_position,
    assigned_to_user_id,
    priority: payload.priority,
  };

  await updateTask(input);

  await syncTaskRootFolderName(payload.id, workspace_id);

  if (payload.tag_ids !== undefined) {
    const desired = uniqueIds(Array.isArray(payload.tag_ids) ? payload.tag_ids : []);

    const effective_column_id = new_column_id ?? task.column_id;

    const col = await getColumnById(effective_column_id, workspace_id);
    if (!col) {
      throw new AppError(
        KANBAN_TASKS_MESSAGES.COLUMN_NOT_FOUND_ERROR,
        HttpStatusCodes.NOT_FOUND.code,
      );
    }

    const validCount = await countValidTagsInSpace(desired, col.space_id);
    if (validCount !== desired.length) {
      throw new AppError(
        KANBAN_TASKS_MESSAGES.INVALID_TAGS_ERROR,
        HttpStatusCodes.BAD_REQUEST.code,
      );
    }

    await replaceTaskTags(payload.id, desired);
  }
}
