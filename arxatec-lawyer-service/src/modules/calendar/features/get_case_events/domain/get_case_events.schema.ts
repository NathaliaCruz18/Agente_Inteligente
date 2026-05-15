import { z } from 'zod';
import { CALENDAR_MESSAGES } from '../../../../../constants';

export const GetCaseEventsSchema = z.object({
  id: z.string().uuid(CALENDAR_MESSAGES.CASE_ID_INVALID_FORMAT_ERROR),
});
