import { z } from 'zod';
import { CALENDAR_MESSAGES } from '../../../../../constants';

export const UpdateHourSchema = z
  .object({
    start_date: z
      .string({ required_error: CALENDAR_MESSAGES.START_DATE_REQUIRED_ERROR })
      .datetime(CALENDAR_MESSAGES.DATE_INVALID_FORMAT_ERROR),
    end_date: z
      .string({ required_error: CALENDAR_MESSAGES.END_DATE_REQUIRED_ERROR })
      .datetime(CALENDAR_MESSAGES.DATE_INVALID_FORMAT_ERROR),
  })
  .refine((d) => new Date(d.start_date) < new Date(d.end_date), {
    message: CALENDAR_MESSAGES.START_DATE_BEFORE_END_DATE_ERROR,
    path: ['end_date'],
  });

export const UpdateHourParamsSchema = z.object({
  id: z.string().uuid(CALENDAR_MESSAGES.EVENT_ID_INVALID_FORMAT_ERROR),
});
