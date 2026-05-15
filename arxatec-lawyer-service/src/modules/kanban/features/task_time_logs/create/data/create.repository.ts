import prisma from '../../../../../../config/prisma_client';

export interface CreateTimeLogDto {
  task_id: string;
  user_id: string;
  start_time: Date;
  end_time?: Date;
  duration?: number;
  description?: string;
}

export async function createTimeLog(data: CreateTimeLogDto) {
  return prisma.task_time_logs.create({
    data: {
      task_id: data.task_id,
      user_id: data.user_id,
      start_time: data.start_time,
      end_time: data.end_time || null,
      duration: data.duration || null,
      description: data.description || null,
    },
  });
}

export async function findActiveTimeLog(task_id: string, user_id: string) {
  return prisma.task_time_logs.findFirst({
    where: {
      task_id,
      user_id,
      end_time: null,
    },
    orderBy: {
      start_time: 'desc',
    },
  });
}

export async function updateTimeLog(id: string, data: Partial<CreateTimeLogDto>) {
  return prisma.task_time_logs.update({
    where: { id },
    data,
  });
}
