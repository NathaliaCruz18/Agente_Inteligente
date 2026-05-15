import { z } from 'zod';
import { KANBAN_TASKS_MESSAGES } from '../../../../../../constants';

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function parseIsoDateStrict(value: string): Date | null {
  if (!ISO_DATE_REGEX.test(value)) return null;

  const [y, m, d] = value.split('-').map((x) => Number(x));
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return null;

  const dt = new Date(Date.UTC(y, m - 1, d));
  if (Number.isNaN(dt.getTime())) return null;

  if (dt.getUTCFullYear() !== y) return null;
  if (dt.getUTCMonth() !== m - 1) return null;
  if (dt.getUTCDate() !== d) return null;

  return dt;
}

const IsoDateSchema = z
  .string({ invalid_type_error: KANBAN_TASKS_MESSAGES.DUE_DATE_INVALID_TYPE_ERROR })
  .regex(ISO_DATE_REGEX, { message: KANBAN_TASKS_MESSAGES.DUE_DATE_INVALID_ERROR })
  .refine((v) => parseIsoDateStrict(v) !== null, {
    message: KANBAN_TASKS_MESSAGES.DUE_DATE_INVALID_ERROR,
  })
  .transform((v) => parseIsoDateStrict(v) as Date);

export const CreateSchema = z.object({
  title: z
    .string({
      required_error: KANBAN_TASKS_MESSAGES.TITLE_REQUIRED_ERROR,
      invalid_type_error: KANBAN_TASKS_MESSAGES.TITLE_INVALID_TYPE_ERROR,
    })
    .min(3, KANBAN_TASKS_MESSAGES.TITLE_MIN_LENGTH_ERROR)
    .max(120, KANBAN_TASKS_MESSAGES.TITLE_MAX_LENGTH_ERROR)
    .trim(),

  description: z
    .string({ invalid_type_error: KANBAN_TASKS_MESSAGES.DESCRIPTION_INVALID_TYPE_ERROR })
    .max(500, KANBAN_TASKS_MESSAGES.DESCRIPTION_MAX_LENGTH_ERROR)
    .optional()
    .nullable()
    .transform((v) => (typeof v === 'string' ? v.trim() : v)),

  start_date: z
    .string({ invalid_type_error: KANBAN_TASKS_MESSAGES.START_DATE_INVALID_TYPE_ERROR })
    .regex(ISO_DATE_REGEX, { message: KANBAN_TASKS_MESSAGES.START_DATE_INVALID_TYPE_ERROR })
    .refine((v) => parseIsoDateStrict(v) !== null, {
      message: KANBAN_TASKS_MESSAGES.START_DATE_INVALID_TYPE_ERROR,
    })
    .transform((v) => parseIsoDateStrict(v) as Date)
    .optional()
    .nullable(),

  due_date: IsoDateSchema.optional().nullable(),

  case_id: z
    .string({ invalid_type_error: KANBAN_TASKS_MESSAGES.CASE_ID_INVALID_TYPE_ERROR })
    .uuid(KANBAN_TASKS_MESSAGES.CASE_ID_INVALID_FORMAT_ERROR)
    .optional(),

  column_id: z
    .string({
      required_error: KANBAN_TASKS_MESSAGES.COLUMN_ID_REQUIRED_ERROR,
      invalid_type_error: KANBAN_TASKS_MESSAGES.COLUMN_ID_INVALID_TYPE_ERROR,
    })
    .uuid(KANBAN_TASKS_MESSAGES.COLUMN_ID_INVALID_FORMAT_ERROR),

  parent_id: z
    .string({ invalid_type_error: KANBAN_TASKS_MESSAGES.PARENT_ID_INVALID_TYPE_ERROR })
    .uuid(KANBAN_TASKS_MESSAGES.PARENT_ID_INVALID_FORMAT_ERROR)
    .optional()
    .nullable(),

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
    .nullable()
    .transform((v) => (Array.isArray(v) ? v : [])),
  priority: z
    .enum(['high', 'medium', 'low', 'critical'], {
      invalid_type_error: KANBAN_TASKS_MESSAGES.PRIORITY_INVALID_ERROR,
    })
    .optional(),
});
