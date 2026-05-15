import { z } from 'zod';
import { SHARED_MESSAGES } from '../../../../../../constants';

export const GetListSchema = z.object({
  page: z.string().regex(/^\d+$/, SHARED_MESSAGES.PAGE_INVALID_TYPE_ERROR).optional(),
  limit: z.string().regex(/^\d+$/, SHARED_MESSAGES.LIMIT_INVALID_TYPE_ERROR).optional(),
  search: z
    .string()
    .trim()
    .min(1, SHARED_MESSAGES.SEARCH_MIN_LENGTH_ERROR)
    .max(100, SHARED_MESSAGES.SEARCH_MAX_LENGTH_ERROR)
    .optional(),
  all: z.string().optional().default('false'),
});
