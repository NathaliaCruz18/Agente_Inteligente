import { z } from 'zod';
import { SHARED_MESSAGES } from '../../../../../../constants';

export const GetListSchema = z.object({
  search: z
    .string()
    .trim()
    .min(1, { message: SHARED_MESSAGES.SEARCH_MIN_LENGTH_ERROR })
    .max(100, { message: SHARED_MESSAGES.SEARCH_MAX_LENGTH_ERROR })
    .optional(),

  page: z.coerce
    .number({ invalid_type_error: SHARED_MESSAGES.PAGE_INVALID_TYPE_ERROR })
    .int({ message: SHARED_MESSAGES.PAGE_INVALID_TYPE_ERROR })
    .positive({ message: SHARED_MESSAGES.PAGE_INVALID_VALUE_ERROR })
    .min(1, { message: SHARED_MESSAGES.PAGE_MIN_VALUE_ERROR })
    .default(1),

  limit: z.coerce
    .number({ invalid_type_error: SHARED_MESSAGES.LIMIT_INVALID_TYPE_ERROR })
    .int({ message: SHARED_MESSAGES.LIMIT_INVALID_TYPE_ERROR })
    .positive({ message: SHARED_MESSAGES.LIMIT_INVALID_VALUE_ERROR })
    .max(100, { message: SHARED_MESSAGES.LIMIT_MAX_VALUE_ERROR })
    .min(1, { message: SHARED_MESSAGES.LIMIT_MIN_VALUE_ERROR })
    .default(10),
});
