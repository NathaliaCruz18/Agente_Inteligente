import { z } from 'zod';
import { KANBAN_TASKS_MESSAGES } from '../../../../../../constants';

export const UploadAttachmentSchema = z.object({
  task_id: z
    .string({
      required_error: KANBAN_TASKS_MESSAGES.TASK_ID_REQUIRED_ERROR,
      invalid_type_error: KANBAN_TASKS_MESSAGES.TASK_ID_INVALID_TYPE_ERROR,
    })
    .uuid(KANBAN_TASKS_MESSAGES.TASK_ID_INVALID_FORMAT_ERROR),
});
