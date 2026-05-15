import { createMultipleCalendarEvents } from './calendar.repository';
import { CALENDAR_EVENTS } from './calendar.constants';

export async function seedCalendarEvents(lawyerId: string, workspaceId: string) {
  const eventsData = CALENDAR_EVENTS.map((event) => ({
    title: event.title,
    description: event.description,
    start_date: event.start_date,
    end_date: event.end_date,
    location: event.location,
    reminder_minutes: event.reminder_minutes,
    created_by_user_id: lawyerId,
    workspace_id: workspaceId,
  }));

  return createMultipleCalendarEvents(eventsData);
}
