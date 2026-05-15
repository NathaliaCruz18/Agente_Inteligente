import { z } from 'zod';
import { CASE_CATEGORY, CASE_STATUS, CASE_URGENCY } from '../../../../../../types';
import { SHARED_MESSAGES } from '../../../../../../constants';

export const GetListSchema = z.object({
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
    .string()
    .min(1, { message: SHARED_MESSAGES.SEARCH_MIN_LENGTH_ERROR })
    .max(100, { message: SHARED_MESSAGES.SEARCH_MAX_LENGTH_ERROR })
    .optional(),
  category: z.nativeEnum(CASE_CATEGORY).optional(),
  status: z.nativeEnum(CASE_STATUS).optional(),
  urgency: z.nativeEnum(CASE_URGENCY).optional(),
  contact_id: z.string().uuid().optional(),
  archived: z.enum(['true', 'false']).optional(),
});
