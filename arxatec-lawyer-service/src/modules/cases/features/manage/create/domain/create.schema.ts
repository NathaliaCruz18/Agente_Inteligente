import { z } from 'zod';
import { CASES_MANAGE_MESSAGES } from '../../../../../../constants/messages/modules';
import { CASE_CATEGORY, CASE_STATUS, CASE_URGENCY } from '../../../../../../types';

export const CreateSchema = z.object({
  title: z
    .string({
      required_error: CASES_MANAGE_MESSAGES.TITLE_REQUIRED_ERROR,
      invalid_type_error: CASES_MANAGE_MESSAGES.TITLE_INVALID_TYPE_ERROR,
    })
    .min(5, CASES_MANAGE_MESSAGES.TITLE_MIN_LENGTH_ERROR)
    .max(120, CASES_MANAGE_MESSAGES.TITLE_MAX_LENGTH_ERROR),

  description: z
    .string({
      required_error: CASES_MANAGE_MESSAGES.DESCRIPTION_REQUIRED_ERROR,
      invalid_type_error: CASES_MANAGE_MESSAGES.DESCRIPTION_INVALID_TYPE_ERROR,
    })
    .min(20, CASES_MANAGE_MESSAGES.DESCRIPTION_MIN_LENGTH_ERROR)
    .max(2000, CASES_MANAGE_MESSAGES.DESCRIPTION_MAX_LENGTH_ERROR),

  category: z.nativeEnum(CASE_CATEGORY, {
    required_error: CASES_MANAGE_MESSAGES.CATEGORY_REQUIRED_ERROR,
    invalid_type_error: CASES_MANAGE_MESSAGES.CATEGORY_INVALID_ERROR,
  }),

  urgency: z
    .nativeEnum(CASE_URGENCY, {
      errorMap: () => ({
        message: CASES_MANAGE_MESSAGES.URGENCY_INVALID_ERROR,
      }),
    })
    .default(CASE_URGENCY.MEDIUM)
    .optional(),

  status: z
    .nativeEnum(CASE_STATUS, {
      errorMap: () => ({
        message: CASES_MANAGE_MESSAGES.STATUS_INVALID_ERROR,
      }),
    })
    .optional(),

  reference_code: z.preprocess(
    (val) => {
      if (val === undefined || val === null) return undefined;
      if (typeof val !== 'string') return val;
      const t = val.trim();
      return t.length === 0 ? undefined : t;
    },
    z
      .string({ invalid_type_error: CASES_MANAGE_MESSAGES.REFERENCE_CODE_INVALID_TYPE_ERROR })
      .max(50, CASES_MANAGE_MESSAGES.REFERENCE_CODE_MAX_LENGTH_ERROR)
      .regex(/^[A-Za-z0-9._~-]+$/, CASES_MANAGE_MESSAGES.REFERENCE_CODE_PATH_FORMAT_ERROR)
      .optional(),
  ),

  contact_id: z
    .string({
      invalid_type_error: CASES_MANAGE_MESSAGES.CONTACT_ID_INVALID_TYPE_ERROR,
    })
    .uuid(CASES_MANAGE_MESSAGES.CONTACT_ID_INVALID_FORMAT_ERROR)
    .optional(),

  file_ids: z
    .array(
      z
        .string({ invalid_type_error: 'FILE_ID_INVALID_TYPE_ERROR' })
        .uuid('FILE_ID_INVALID_FORMAT_ERROR'),
    )
    .optional(),
});
