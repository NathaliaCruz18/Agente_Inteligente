import { z } from 'zod';
import { SHARED_MESSAGES } from '../../../../../../constants';

export const GetListSchema = z.object({
  search: z
    .string()
    .min(1, { message: SHARED_MESSAGES.SEARCH_MIN_LENGTH_ERROR })
    .max(100, { message: SHARED_MESSAGES.SEARCH_MAX_LENGTH_ERROR })
    .optional(),
});
