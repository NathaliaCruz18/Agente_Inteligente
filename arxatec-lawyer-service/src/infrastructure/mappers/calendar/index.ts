import { CalendarColor } from '../../../types';
import { calendar_color } from '../../../generated/client';

export const toPrismaCalendarColor = (color: CalendarColor): calendar_color =>
  color as calendar_color;

export const fromPrismaCalendarColor = (color: calendar_color): CalendarColor =>
  color as CalendarColor;