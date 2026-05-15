import prisma from '../../../../../../config/prisma_client';

export async function getTimeLogsByTaskId(task_id: string, user_id?: string) {
  return prisma.task_time_logs.findMany({
    where: {
      task_id,
      ...(user_id ? { user_id } : {}),
    },
    orderBy: {
      created_at: 'desc',
    },
    include: {
      user: {
        select: {
          user_id: true,
          user: {
            select: {
              first_name: true,
              last_name: true,
              profile_image: true,
            },
          },
        },
      },
    },
  });
}

export async function getActiveTimeLogForUser(user_id: string) {
  return prisma.task_time_logs.findFirst({
    where: {
      user_id,
      end_time: null,
    },
    include: {
      task: {
        select: {
          id: true,
          title: true,
        },
      },
    },
  });
}
