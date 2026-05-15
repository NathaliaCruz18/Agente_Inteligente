import type { CalendarEvent } from "../../../types";

export interface CalendarDay {
  date: string;
  isCurrentMonth?: boolean;
  isToday?: boolean;
  isSelected?: boolean;
  events: CalendarEvent[];
}
