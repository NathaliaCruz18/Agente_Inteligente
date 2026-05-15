import { z } from 'zod';
import { CALENDAR_MESSAGES } from '../../../../../constants';
import { CALENDAR_COLORS } from '../../../../../types';

export const UpdateParamsSchema = z.object({
  id: z.string().uuid(CALENDAR_MESSAGES.EVENT_ID_INVALID_FORMAT_ERROR),
});

export const UpdateSchema = z
  .object({
    title: z
      .string()
      .min(3, CALENDAR_MESSAGES.TITLE_MIN_LENGTH_ERROR)
      .max(150, CALENDAR_MESSAGES.TITLE_MAX_LENGTH_ERROR)
      .trim()
      .optional(),
    description: z.string().max(2000, CALENDAR_MESSAGES.DESCRIPTION_MAX_LENGTH_ERROR).optional(),
    start_date: z.string().datetime().optional(),
    end_date: z.string().datetime().optional(),
    location: z.string().max(150, CALENDAR_MESSAGES.LOCATION_MAX_LENGTH_ERROR).optional(),
    color: z
      .nativeEnum(CALENDAR_COLORS, {
        required_error: CALENDAR_MESSAGES.COLOR_REQUIRED_ERROR,
      })
      .optional(),
    reminder_minutes: z
      .number()
      .int()
      .positive()
      .max(24 * 60)
      .optional(),
    case_id: z.string().uuid(CALENDAR_MESSAGES.CASE_ID_INVALID_FORMAT_ERROR).nullable().optional(),
  })
  .refine(
    (d) => {
      if (d.start_date && d.end_date) return new Date(d.start_date) < new Date(d.end_date);
      return true;
    },
    {
      message: CALENDAR_MESSAGES.START_DATE_BEFORE_END_DATE_ERROR,
      path: ['end_date'],
    },
  );
