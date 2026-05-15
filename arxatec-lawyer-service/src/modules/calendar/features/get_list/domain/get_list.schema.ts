import { z } from 'zod';
import { CALENDAR_MESSAGES } from '../../../../../constants';

export const GetListSchema = z.object({
  start: z.string().datetime(CALENDAR_MESSAGES.DATE_INVALID_FORMAT_ERROR).optional(),
  end: z.string().datetime(CALENDAR_MESSAGES.DATE_INVALID_FORMAT_ERROR).optional(),
  case_id: z.string().uuid(CALENDAR_MESSAGES.CASE_ID_INVALID_FORMAT_ERROR).optional(),
});