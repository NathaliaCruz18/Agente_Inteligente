import prisma from '../../../../../config/prisma_client';

export function findEventById(eventId: string, workspaceId: string) {
  return prisma.calendar_events.findFirst({
    where: {
      id: eventId,
      workspace_id: workspaceId,
    },
    select: {
      id: true,
      workspace_id: true,
    },
  });
}

export function updateEventTime(eventId: string, startDate: Date, endDate: Date) {
  return prisma.calendar_events.update({
    where: { id: eventId },
    data: { start_date: startDate, end_date: endDate },
    select: { id: true },
  });
}

export function findTimezoneByUserId(userId: string) {
  return prisma.preferences.findUnique({
    where: { user_id: userId },
    select: { timezone: true },
  });
}
