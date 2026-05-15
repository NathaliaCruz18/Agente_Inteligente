import { z } from 'zod';
import { KANBAN_TASKS_MESSAGES } from '../../../../../../constants';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function parseIsoDateOrNull(v: string): Date | null {
  const d = new Date(`${v}T00:00:00.000Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

const StartDateSchema = z
  .string({ invalid_type_error: KANBAN_TASKS_MESSAGES.START_DATE_INVALID_TYPE_ERROR })
  .regex(ISO_DATE, { message: KANBAN_TASKS_MESSAGES.START_DATE_INVALID_TYPE_ERROR })
  .refine((v) => parseIsoDateOrNull(v) !== null, {
    message: KANBAN_TASKS_MESSAGES.START_DATE_INVALID_TYPE_ERROR,
  })
  .transform((v) => parseIsoDateOrNull(v) as Date);

const DueDateSchema = z
  .string({ invalid_type_error: KANBAN_TASKS_MESSAGES.DUE_DATE_INVALID_TYPE_ERROR })
  .regex(ISO_DATE, { message: KANBAN_TASKS_MESSAGES.DUE_DATE_INVALID_ERROR })
  .refine((v) => parseIsoDateOrNull(v) !== null, {
    message: KANBAN_TASKS_MESSAGES.DUE_DATE_INVALID_ERROR,
  })
  .transform((v) => parseIsoDateOrNull(v) as Date);

export const UpdateBodySchema = z.object({
  title: z
    .string({ invalid_type_error: KANBAN_TASKS_MESSAGES.TITLE_INVALID_TYPE_ERROR })
    .min(3, KANBAN_TASKS_MESSAGES.TITLE_MIN_LENGTH_ERROR)
    .max(120, KANBAN_TASKS_MESSAGES.TITLE_MAX_LENGTH_ERROR)
    .trim()
    .optional(),

  description: z
    .string({ invalid_type_error: KANBAN_TASKS_MESSAGES.DESCRIPTION_INVALID_TYPE_ERROR })
    .max(500, KANBAN_TASKS_MESSAGES.DESCRIPTION_MAX_LENGTH_ERROR)
    .optional()
    .nullable()
    .transform((v) => (typeof v === 'string' ? v.trim() : v)),

  start_date: StartDateSchema.optional().nullable(),

  due_date: DueDateSchema.optional().nullable(),

  column_id: z
    .string({ invalid_type_error: KANBAN_TASKS_MESSAGES.COLUMN_ID_INVALID_TYPE_ERROR })
    .uuid(KANBAN_TASKS_MESSAGES.COLUMN_ID_INVALID_FORMAT_ERROR)
    .optional(),

  case_id: z
    .string({ invalid_type_error: KANBAN_TASKS_MESSAGES.CASE_ID_INVALID_TYPE_ERROR })
    .uuid(KANBAN_TASKS_MESSAGES.CASE_ID_INVALID_FORMAT_ERROR)
    .optional()
    .nullable(),

  position: z.coerce
    .number({ invalid_type_error: KANBAN_TASKS_MESSAGES.POSITION_INVALID_TYPE_ERROR })
    .int(KANBAN_TASKS_MESSAGES.POSITION_INVALID_ERROR)
    .min(0, KANBAN_TASKS_MESSAGES.POSITION_MIN_ERROR)
    .optional(),

  assigned_to_user_id: z
    .string({ invalid_type_error: KANBAN_TASKS_MESSAGES.ASSIGNED_TO_USER_ID_INVALID_TYPE_ERROR })
    .uuid(KANBAN_TASKS_MESSAGES.ASSIGNED_TO_USER_ID_INVALID_FORMAT_ERROR)
    .optional()
    .nullable(),

  tag_ids: z
    .array(
      z
        .string({ invalid_type_error: KANBAN_TASKS_MESSAGES.TAG_ID_INVALID_TYPE_ERROR })
        .uuid(KANBAN_TASKS_MESSAGES.TAG_ID_INVALID_FORMAT_ERROR),
      { invalid_type_error: KANBAN_TASKS_MESSAGES.TAG_IDS_INVALID_TYPE_ERROR },
    )
    .max(20, KANBAN_TASKS_MESSAGES.TAG_IDS_MAX_LENGTH_ERROR)
    .optional()
    .nullable(),
  priority: z
    .enum(['high', 'medium', 'low', 'critical'], {
      invalid_type_error: KANBAN_TASKS_MESSAGES.PRIORITY_INVALID_ERROR,
    })
    .optional(),
});

export const UpdateParamsSchema = z.object({
  id: z
    .string({
      required_error: KANBAN_TASKS_MESSAGES.TASK_ID_REQUIRED_ERROR,
      invalid_type_error: KANBAN_TASKS_MESSAGES.TASK_ID_INVALID_TYPE_ERROR,
    })
    .uuid(KANBAN_TASKS_MESSAGES.TASK_ID_INVALID_FORMAT_ERROR),
});

export const UpdateRequestSchema = UpdateParamsSchema.merge(UpdateBodySchema);