import { z } from 'zod';
import { CASES_MANAGE_MESSAGES } from '../../../../../../constants';
import { CASE_CATEGORY, CASE_STATUS, CASE_URGENCY } from '../../../../../../types';

export const UpdateParamsSchema = z.object({
  id: z
    .string({ invalid_type_error: CASES_MANAGE_MESSAGES.CASE_ID_INVALID_TYPE_ERROR })
    .uuid(CASES_MANAGE_MESSAGES.CASE_ID_INVALID_FORMAT_ERROR),
});

export const UpdateSchema = z.object({
  title: z
    .string({ invalid_type_error: CASES_MANAGE_MESSAGES.TITLE_INVALID_TYPE_ERROR })
    .min(5, CASES_MANAGE_MESSAGES.TITLE_MIN_LENGTH_ERROR)
    .max(120, CASES_MANAGE_MESSAGES.TITLE_MAX_LENGTH_ERROR)
    .optional(),

  description: z
    .string({ invalid_type_error: CASES_MANAGE_MESSAGES.DESCRIPTION_INVALID_TYPE_ERROR })
    .min(20, CASES_MANAGE_MESSAGES.DESCRIPTION_MIN_LENGTH_ERROR)
    .max(2000, CASES_MANAGE_MESSAGES.DESCRIPTION_MAX_LENGTH_ERROR)
    .optional(),

  category: z
    .nativeEnum(CASE_CATEGORY, {
      errorMap: () => ({ message: CASES_MANAGE_MESSAGES.CATEGORY_INVALID_ERROR }),
    })
    .optional(),

  urgency: z
    .nativeEnum(CASE_URGENCY, {
      errorMap: () => ({
        message: CASES_MANAGE_MESSAGES.URGENCY_INVALID_ERROR,
      }),
    })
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
    .nullable()
    .optional(),
});