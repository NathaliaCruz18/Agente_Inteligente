import { z } from 'zod';
import { KANBAN_TASKS_MESSAGES } from '../../../../../../constants';

export const DeleteAttachmentSchema = z.object({
  task_id: z
    .string({
      required_error: KANBAN_TASKS_MESSAGES.TASK_ID_REQUIRED_ERROR,
      invalid_type_error: KANBAN_TASKS_MESSAGES.TASK_ID_INVALID_TYPE_ERROR,
    })
    .uuid(KANBAN_TASKS_MESSAGES.TASK_ID_INVALID_FORMAT_ERROR),

  file_id: z
    .string({
      required_error: KANBAN_TASKS_MESSAGES.FILE_ID_REQUIRED_ERROR,
      invalid_type_error: KANBAN_TASKS_MESSAGES.FILE_ID_INVALID_TYPE_ERROR,
    })
    .uuid(KANBAN_TASKS_MESSAGES.FILE_ID_INVALID_FORMAT_ERROR),
});
