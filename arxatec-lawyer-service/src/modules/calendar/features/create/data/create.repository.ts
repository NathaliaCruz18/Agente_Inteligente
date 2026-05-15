import prisma from '../../../../../config/prisma_client';
import { toPrismaCalendarColor } from '../../../../../infrastructure';
import { CreateCalendarEvent } from '../../../../../types';

export function createCalendarEvent(data: CreateCalendarEvent) {
  return prisma.calendar_events.create({
    data: {
      title: data.title,
      description: data.description,
      start_date: data.start_date,
      end_date: data.end_date,
      location: data.location,
      reminder_minutes: data.reminder_minutes,
      color: toPrismaCalendarColor(data.color),
      workspace_id: data.workspace_id,
      created_by_user_id: data.created_by_user_id,
      case_id: data.case_id,
    },
    select: { id: true },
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

export function findTimezoneByUserId(userId: string) {
  return prisma.preferences.findUnique({
    where: { user_id: userId },
    select: { timezone: true },
  });
}