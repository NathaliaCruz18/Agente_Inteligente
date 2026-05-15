import { z } from 'zod';
import { KANBAN_TASKS_MESSAGES } from '../../../../../../constants';

export const GetListSchema = z.object({
  column_id: z
    .string({
      required_error: KANBAN_TASKS_MESSAGES.COLUMN_ID_REQUIRED_ERROR,
      invalid_type_error: KANBAN_TASKS_MESSAGES.COLUMN_ID_INVALID_TYPE_ERROR,
    })
    .uuid(KANBAN_TASKS_MESSAGES.COLUMN_ID_INVALID_FORMAT_ERROR),

  page: z.coerce
    .number({ invalid_type_error: KANBAN_TASKS_MESSAGES.PAGE_INVALID_TYPE_ERROR })
    .int(KANBAN_TASKS_MESSAGES.PAGE_INVALID_TYPE_ERROR)
    .min(1, KANBAN_TASKS_MESSAGES.PAGE_MIN_ERROR)
    .optional(),

  limit: z.coerce
    .number({ invalid_type_error: KANBAN_TASKS_MESSAGES.LIMIT_INVALID_TYPE_ERROR })
    .int(KANBAN_TASKS_MESSAGES.LIMIT_INVALID_TYPE_ERROR)
    .min(1, KANBAN_TASKS_MESSAGES.LIMIT_MIN_ERROR)
    .max(100, KANBAN_TASKS_MESSAGES.LIMIT_MAX_ERROR)
    .optional(),

  search: z
    .string({ invalid_type_error: KANBAN_TASKS_MESSAGES.SEARCH_INVALID_TYPE_ERROR })
    .max(120, KANBAN_TASKS_MESSAGES.SEARCH_MAX_LENGTH_ERROR)
    .optional()
    .transform((v) => {
      const s = v?.trim();
      return s && s.length > 0 ? s : undefined;
    }),

  parent_id: z
    .string({ invalid_type_error: KANBAN_TASKS_MESSAGES.PARENT_ID_INVALID_TYPE_ERROR })
    .uuid(KANBAN_TASKS_MESSAGES.PARENT_ID_INVALID_FORMAT_ERROR)
    .optional()
    .nullable(),
});
