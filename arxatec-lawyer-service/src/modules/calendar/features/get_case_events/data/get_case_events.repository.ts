import prisma from '../../../../../config/prisma_client';

export function findTimezoneByUserId(userId: string) {
  return prisma.preferences.findUnique({
    where: { user_id: userId },
    select: { timezone: true },
  });
}

export async function findEventsByCase(caseId: string, workspaceId: string) {
  return prisma.calendar_events.findMany({
    where: {
      case_id: caseId,
      workspace_id: workspaceId,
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
