import { z } from 'zod';
import { SHARED_MESSAGES } from '../../../../../../constants';

export const GetListSchema = z.object({
  search: z
    .string()
    .trim()
    .min(1, SHARED_MESSAGES.SEARCH_MIN_LENGTH_ERROR)
    .max(100, SHARED_MESSAGES.SEARCH_MAX_LENGTH_ERROR)
    .optional(),
});

export type GetListQuery = z.infer<typeof GetListSchema>;
