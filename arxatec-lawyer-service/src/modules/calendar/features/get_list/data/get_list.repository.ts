import prisma from '../../../../../config/prisma_client';
import { calendarFilters } from '../domain/get_list.type';

export function findEvents(filters: calendarFilters) {
  const { workspaceId, caseId, start, end } = filters;
  return prisma.calendar_events.findMany({
    where: {
      workspace_id: workspaceId,
      ...(caseId ? { case_id: caseId } : {}),
      ...(start || end
        ? {
            AND: [
              start ? { start_date: { gte: start } } : {},
              end ? { start_date: { lte: end } } : {},
            ],
          }
        : {}),
    },
    orderBy: { start_date: 'asc' },
    select: {
      id: true,
      title: true,
      description: true,
      start_date: true,
      end_date: true,
      location: true,
      reminder_minutes: true,
      case: { select: { id: true, title: true } },
      color: true,
    },
  });
}

export function findTimezoneByUserId(userId: string) {
  return prisma.preferences.findUnique({
    where: { user_id: userId },
    select: { timezone: true },
  });
}
