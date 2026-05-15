import prisma from '../../../../../../config/prisma_client';

export async function findColumnsByUser(space_id: string, caseId?: string) {
  return prisma.task_columns.findMany({
    where: { space_id },
    orderBy: { position: 'asc' },
    select: {
      id: true,
      title: true,
      position: true,
      tasks: {
        where: {
          parent_id: null,
          is_draft: false,
          ...(caseId ? { case_id: caseId } : {}),
        },
        orderBy: { position: 'asc' },
        select: {
          id: true,
          title: true,
          description: true,
          position: true,
          priority: true,
          due_date: true,
          start_date: true,
          case_id: true,
          assigned_to: {
            select: {
              user: {
                select: {
                  id: true,
                  first_name: true,
                  last_name: true,
                  profile_image: true,
                },
              },
            },
          },
          tags: {
            select: {
              tag: {
                select: {
                  id: true,
                  name: true,
                  color: true,
                },
              },
            },
          },
        },
      },
    },
  });
}

export async function findColumnsByUserWithoutTasks(space_id: string) {
  return prisma.task_columns.findMany({
    where: { space_id },
    orderBy: { position: 'asc' },
    select: {
      id: true,
      title: true,
      position: true,
    },
  });
}

export function findTimezoneByUserId(userId: string) {
  return prisma.preferences.findUnique({
    where: { user_id: userId },
    select: { timezone: true },
  });
}
