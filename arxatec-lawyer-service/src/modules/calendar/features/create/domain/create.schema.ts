import { z } from 'zod';
import { CALENDAR_MESSAGES } from '../../../../../constants/messages/modules/calendar';
import { CALENDAR_COLORS } from '../../../../../types/calendar';

export const CreateSchema = z
  .object({
    title: z
      .string({ required_error: CALENDAR_MESSAGES.TITLE_REQUIRED_ERROR })
      .min(3, CALENDAR_MESSAGES.TITLE_MIN_LENGTH_ERROR)
      .max(150, CALENDAR_MESSAGES.TITLE_MAX_LENGTH_ERROR)
      .trim(),

    description: z.string().max(2000, CALENDAR_MESSAGES.DESCRIPTION_MAX_LENGTH_ERROR).optional(),

    start_date: z
      .string({ required_error: CALENDAR_MESSAGES.START_DATE_REQUIRED_ERROR })
      .datetime(CALENDAR_MESSAGES.DATE_INVALID_FORMAT_ERROR),

    end_date: z
      .string({ required_error: CALENDAR_MESSAGES.END_DATE_REQUIRED_ERROR })
      .datetime(CALENDAR_MESSAGES.DATE_INVALID_FORMAT_ERROR),

    location: z.string().max(150, CALENDAR_MESSAGES.LOCATION_MAX_LENGTH_ERROR).optional(),

    color: z.nativeEnum(CALENDAR_COLORS, {
      required_error: CALENDAR_MESSAGES.COLOR_REQUIRED_ERROR,
    }),

    reminder_minutes: z
      .number()
      .int()
      .positive()
      .max(24 * 60)
      .optional(),

    case_id: z.string().uuid(CALENDAR_MESSAGES.CASE_ID_INVALID_FORMAT_ERROR).optional(),
  })
  .refine((data) => new Date(data.start_date) < new Date(data.end_date), {
    message: CALENDAR_MESSAGES.START_DATE_BEFORE_END_DATE_ERROR,
    path: ['end_date'],
  });
