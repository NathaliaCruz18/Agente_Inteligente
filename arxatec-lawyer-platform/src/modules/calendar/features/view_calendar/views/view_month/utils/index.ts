import type { CalendarEvent } from "../../../types";
import type { CalendarDay } from "../types";

/**
 * Generates calendar days for a month view
 * @param date - The date to generate the calendar for
 * @param events - Optional array of events to populate the calendar
 * @returns Array of calendar days including previous and next month days to fill the grid
 */
const getLocalISOString = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getDateKeyFromISO = (value: string): string => {
  const match = value.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) return match[1];

  const parsed = new Date(value);
  return getLocalISOString(parsed);
};

export const generateCalendarDays = (
  date: Date,
  events: CalendarEvent[] = []
): CalendarDay[] => {
  const year = date.getFullYear();
  const month = date.getMonth();

  // Get first day of the month
  const firstDayOfMonth = new Date(year, month, 1);
  // Get last day of the month
  const lastDayOfMonth = new Date(year, month + 1, 0);

  // Get day of week for first day (0 = Sunday, 1 = Monday, etc.)
  // Adjust so Monday = 0
  let firstDayOfWeek = firstDayOfMonth.getDay();
  firstDayOfWeek = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;

  // Get today's date for comparison
  const today = new Date();
  const todayStr = getLocalISOString(today);

  const days: CalendarDay[] = [];

  // Add days from previous month
  const prevMonthLastDay = new Date(year, month, 0);
  const prevMonthDays = prevMonthLastDay.getDate();

  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const day = prevMonthDays - i;
    const dateObj = new Date(year, month - 1, day);
    const dateStr = getLocalISOString(dateObj);

    days.push({
      date: dateStr,
      events: events.filter(
        (event) => getDateKeyFromISO(event.date) === dateStr
      ),
    });
  }

  // Add days from current month
  const daysInMonth = lastDayOfMonth.getDate();
  for (let day = 1; day <= daysInMonth; day++) {
    const dateObj = new Date(year, month, day);
    const dateStr = getLocalISOString(dateObj);

    days.push({
      date: dateStr,
      isCurrentMonth: true,
      isToday: dateStr === todayStr,
      events: events.filter(
        (event) => getDateKeyFromISO(event.date) === dateStr
      ),
    });
  }

  // Add days from next month to complete the grid (42 days = 6 rows × 7 days)
  const remainingDays = 42 - days.length;
  for (let day = 1; day <= remainingDays; day++) {
    const dateObj = new Date(year, month + 1, day);
    const dateStr = getLocalISOString(dateObj);

    days.push({
      date: dateStr,
      events: events.filter(
        (event) => getDateKeyFromISO(event.date) === dateStr
      ),
    });
  }

  return days;
};
