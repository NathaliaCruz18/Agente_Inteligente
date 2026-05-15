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

export function deleteEventById(eventId: string, workspaceId: string) {
  return prisma.calendar_events.deleteMany({
    where: {
      id: eventId,
      workspace_id: workspaceId,
    },
  });
}