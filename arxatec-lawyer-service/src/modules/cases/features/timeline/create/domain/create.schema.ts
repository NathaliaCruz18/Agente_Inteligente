import { z } from 'zod';
import { CASE_TIMELINE_MESSAGES, SHARED_MESSAGES } from '../../../../../../constants';

const PrecisionEnum = z.enum(['day', 'month', 'year', 'unknown']);

export const CreateSchema = z.object({
  case_id: z.string().uuid(CASE_TIMELINE_MESSAGES.CASE_ID_INVALID_FORMAT),

  file_id: z.string().uuid(CASE_TIMELINE_MESSAGES.FILE_ID_INVALID_FORMAT).optional().nullable(),

  date_iso: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, { message: CASE_TIMELINE_MESSAGES.DATE_ISO_INVALID_FORMAT })
    .optional()
    .nullable(),

  precision: PrecisionEnum.optional().default('unknown'),

  title: z
    .string({ required_error: CASE_TIMELINE_MESSAGES.TITLE_REQUIRED_ERROR })
    .trim()
    .min(1, CASE_TIMELINE_MESSAGES.TITLE_REQUIRED_ERROR)
    .max(120, CASE_TIMELINE_MESSAGES.TITLE_MAX_LENGTH_ERROR),

  description: z
    .string({ required_error: CASE_TIMELINE_MESSAGES.DESCRIPTION_REQUIRED_ERROR })
    .trim()
    .min(1, CASE_TIMELINE_MESSAGES.DESCRIPTION_REQUIRED_ERROR),

  participants: z.array(z.string()).optional().default([]),

  page: z
    .preprocess(
      (v) => (v === null || v === undefined || v === '' ? null : v),
      z.coerce
        .number()
        .int({ message: SHARED_MESSAGES.PAGE_INVALID_TYPE_ERROR })
        .positive({ message: SHARED_MESSAGES.PAGE_INVALID_VALUE_ERROR }),
    )
    .optional()
    .nullable(),

  evidence: z
    .string()
    .max(280, CASE_TIMELINE_MESSAGES.EVIDENCE_MAX_LENGTH_ERROR)
    .optional()
    .nullable()
    .transform((v) => (typeof v === 'string' ? v.trim() : v)),
});
