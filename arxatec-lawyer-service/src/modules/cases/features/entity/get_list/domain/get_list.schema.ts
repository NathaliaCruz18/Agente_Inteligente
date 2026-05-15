import { z } from 'zod';
import { CASES_SHARED_MESSAGES, SHARED_MESSAGES } from '../../../../../../constants';

export const GetListSchema = z.object({
  case_id: z.string().min(1, CASES_SHARED_MESSAGES.CASE_ID_REQUIRED_ERROR),

  page: z.coerce
    .number()
    .int({ message: SHARED_MESSAGES.PAGE_INVALID_TYPE_ERROR })
    .positive({ message: SHARED_MESSAGES.PAGE_INVALID_VALUE_ERROR })
    .optional(),

  limit: z.coerce
    .number()
    .int({ message: SHARED_MESSAGES.LIMIT_INVALID_TYPE_ERROR })
    .positive({ message: SHARED_MESSAGES.LIMIT_INVALID_VALUE_ERROR })
    .max(100, { message: SHARED_MESSAGES.LIMIT_MAX_VALUE_ERROR })
    .optional(),

  search: z
    .string({ invalid_type_error: SHARED_MESSAGES.SEARCH_INVALID_TYPE_ERROR })
    .min(1, { message: SHARED_MESSAGES.SEARCH_MIN_LENGTH_ERROR })
    .max(100, { message: SHARED_MESSAGES.SEARCH_MAX_LENGTH_ERROR })
    .optional(),
});
