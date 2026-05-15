import prisma from '../../../../../../config/prisma_client';
import type { GetTaskMessagesResponse } from '../domain/get.type';

export async function getTaskMessages(taskId: string): Promise<GetTaskMessagesResponse[]> {
  const messages = await prisma.task_messages.findMany({
    where: { task_id: taskId },
    orderBy: { created_at: 'asc' },
    include: {
      sender: {
        include: {
          user: {
            select: {
              first_name: true,
              last_name: true,
              profile_image: true,
            },
          },
        },
      },
      attachments: {
        select: {
          file: {
            select: {
              id: true,
              name: true,
              mime_type: true,
              size: true,
            },
          },
        },
      },
    },
  });

  return messages.map((msg) => ({
    id: msg.id,
    content: msg.content,
    created_at: msg.created_at.toISOString(),
    user_id: msg.user_id,
    task_id: msg.task_id,
    sent_by: msg.user_id,
    sent_name: `${msg.sender.user.first_name} ${msg.sender.user.last_name}`,
    sender: {
      first_name: msg.sender.user.first_name,
      last_name: msg.sender.user.last_name,
      profile_image: msg.sender.user.profile_image,
    },
    attachments: msg.attachments.map((a) => ({
      id: a.file.id,
      name: a.file.name,
      mime_type: a.file.mime_type,
      size: a.file.size,
    })),
  }));
}

export function findTimezoneByUserId(userId: string) {
  return prisma.preferences.findUnique({
    where: { user_id: userId },
    select: { timezone: true },
  });
}
