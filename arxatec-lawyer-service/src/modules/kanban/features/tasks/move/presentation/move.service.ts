import { AppError } from '../../../../../../utils';
import { KANBAN_TASKS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

import type { MovePayload } from '../domain/move.payload';
import { getTaskById, getColumnById, moveTask } from '../data/move.repository';

export async function moveService(payload: MovePayload, workspace_id: string): Promise<void> {
  const task = await getTaskById(payload.id, workspace_id);
  if (!task) {
    throw new AppError(KANBAN_TASKS_MESSAGES.TASK_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  const targetColumn = await getColumnById(payload.column_id, workspace_id);
  if (!targetColumn) {
    throw new AppError(
      KANBAN_TASKS_MESSAGES.COLUMN_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  if (task.parent_id && task.column_id !== payload.column_id) {
    throw new AppError(
      KANBAN_TASKS_MESSAGES.SUBTASK_COLUMN_MOVE_FORBIDDEN_ERROR,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  await moveTask(payload.id, task.column_id, task.parent_id, payload.column_id, payload.position);
}
