import { z } from 'zod';
import { CASE_TIMELINE_MESSAGES, SHARED_MESSAGES } from '../../../../../../constants';

const PrecisionEnum = z.enum(['day', 'month', 'year', 'unknown']);

const DateIsoSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, { message: CASE_TIMELINE_MESSAGES.DATE_ISO_INVALID_FORMAT });

export const UpdateSchema = z
  .object({
    case_id: z.string().uuid(CASE_TIMELINE_MESSAGES.CASE_ID_INVALID_FORMAT),
    case_timeline_id: z.string().uuid(CASE_TIMELINE_MESSAGES.TIMELINE_ID_INVALID_FORMAT),

    date_iso: DateIsoSchema.optional().nullable(),
    precision: PrecisionEnum.optional(),

    title: z.string().max(120, CASE_TIMELINE_MESSAGES.TITLE_MAX_LENGTH_ERROR).trim().optional(),

    description: z.string().trim().optional(),

    participants: z.array(z.string()).optional(),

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
  })
  .refine(
    (v) =>
      v.date_iso !== undefined ||
      v.precision !== undefined ||
      v.title !== undefined ||
      v.description !== undefined ||
      v.participants !== undefined ||
      v.page !== undefined ||
      v.evidence !== undefined,
    { message: CASE_TIMELINE_MESSAGES.TIMELINE_UPDATE_EMPTY_ERROR },
  );
