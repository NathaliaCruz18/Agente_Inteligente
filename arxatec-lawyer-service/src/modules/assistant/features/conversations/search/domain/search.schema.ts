import { z } from 'zod';
import { SHARED_MESSAGES } from '../../../../../../constants';

export const SearchSchema = z.object({
  query: z
    .string()
    .trim()
    .min(1, SHARED_MESSAGES.SEARCH_MIN_LENGTH_ERROR)
    .max(100, SHARED_MESSAGES.SEARCH_MAX_LENGTH_ERROR),
});
