import prisma from '../../../config/prisma_client';

interface CreateCalendarEventData {
  title: string;
  description?: string;
  start_date: Date;
  end_date: Date;
  location?: string | null;
  reminder_minutes?: number | null;
  case_id?: string | null;
  created_by_user_id: string;
  workspace_id: string;
}

export async function createCalendarEvent(data: CreateCalendarEventData) {
  return prisma.calendar_events.create({
    data: {
      title: data.title,
      description: data.description,
      start_date: data.start_date,
      end_date: data.end_date,
      location: data.location,
      reminder_minutes: data.reminder_minutes,
      case_id: data.case_id,
      created_by_user_id: data.created_by_user_id,
      workspace_id: data.workspace_id,
    },
  });
}

export async function createMultipleCalendarEvents(eventsData: CreateCalendarEventData[]) {
  return prisma.calendar_events.createMany({
    data: eventsData,
  });
}
