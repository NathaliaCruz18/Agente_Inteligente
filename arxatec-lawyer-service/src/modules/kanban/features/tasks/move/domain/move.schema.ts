import { z } from 'zod';
import { KANBAN_TASKS_MESSAGES } from '../../../../../../constants';

export const MoveSchema = z.object({
  id: z
    .string({
      required_error: KANBAN_TASKS_MESSAGES.TASK_ID_REQUIRED_ERROR,
      invalid_type_error: KANBAN_TASKS_MESSAGES.TASK_ID_INVALID_TYPE_ERROR,
    })
    .uuid(KANBAN_TASKS_MESSAGES.TASK_ID_INVALID_FORMAT_ERROR),

  column_id: z
    .string({
      required_error: KANBAN_TASKS_MESSAGES.COLUMN_ID_REQUIRED_ERROR,
      invalid_type_error: KANBAN_TASKS_MESSAGES.COLUMN_ID_INVALID_TYPE_ERROR,
    })
    .uuid(KANBAN_TASKS_MESSAGES.COLUMN_ID_INVALID_FORMAT_ERROR),

  position: z.coerce
    .number({
      required_error: KANBAN_TASKS_MESSAGES.POSITION_REQUIRED_ERROR,
      invalid_type_error: KANBAN_TASKS_MESSAGES.POSITION_INVALID_TYPE_ERROR,
    })
    .int()
    .min(0, KANBAN_TASKS_MESSAGES.POSITION_MIN_ERROR),
});
