import prisma from '../../../../../config/prisma_client';
import { fromPrismaCalendarColor } from '../../../../../infrastructure';
import { CalendarEventWithDetails } from '../domain/get.type';

export async function getCalendarEventWithDetails(
  eventId: string,
  workspaceId: string,
): Promise<CalendarEventWithDetails | null> {
  const result = await prisma.calendar_events.findFirst({
    where: {
      id: eventId,
      workspace_id: workspaceId,
    },
    select: {
      id: true,
      title: true,
      description: true,
      start_date: true,
      end_date: true,
      location: true,
      reminder_minutes: true,
      case_id: true,
      created_by_user_id: true,
      color: true,

      created_by: {
        select: {
          user_id: true,
          user: {
            select: {
              id: true,
              first_name: true,
              last_name: true,
            },
          },
        },
      },
    },
  });

  if (!result) {
    return null;
  }

  return {
    id: result.id,
    title: result.title,
    description: result.description,
    start_date: result.start_date,
    end_date: result.end_date,
    location: result.location,
    reminder_minutes: result.reminder_minutes,
    case_id: result.case_id,
    user_id: result.created_by_user_id,
    user_details: result.created_by,
    color: fromPrismaCalendarColor(result.color),
  };
}

export function findTimezoneByUserId(userId: string) {
  return prisma.preferences.findUnique({
    where: { user_id: userId },
    select: { timezone: true },
  });
}