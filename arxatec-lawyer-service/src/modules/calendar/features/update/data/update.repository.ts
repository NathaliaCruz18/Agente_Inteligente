import prisma from '../../../../../config/prisma_client';
import { toPrismaCalendarColor } from '../../../../../infrastructure';
import { UpdateData } from '../../../../../types/calendar';

export function findEventById(id: string, workspaceId: string) {
  return prisma.calendar_events.findFirst({
    where: {
      id,
      workspace_id: workspaceId,
    },
    select: {
      id: true,
      workspace_id: true,
      case: { select: { id: true, workspace_id: true } },
    },
  });
}

export function findCaseById(caseId: string, workspaceId: string) {
  return prisma.cases.findFirst({
    where: {
      id: caseId,
      workspace_id: workspaceId,
    },
    select: {
      id: true,
      workspace_id: true,
    },
  });
}

export function updateCalendarEventById(id: string, data: UpdateData) {
  return prisma.calendar_events.update({
    where: { id },
    data: {
      title: data.title,
      description: data.description,
      location: data.location,
      reminder_minutes: data.reminder_minutes,
      start_date: data.start_date,
      end_date: data.end_date,
      case: data.case,
      ...(data.color ? { color: toPrismaCalendarColor(data.color) } : {}),
    },
    select: { id: true },
  });
}

export function findTimezoneByUserId(userId: string) {
  return prisma.preferences.findUnique({
    where: { user_id: userId },
    select: { timezone: true },
  });
}