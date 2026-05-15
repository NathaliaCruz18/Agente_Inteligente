import prisma from '../../../../../../config/prisma_client';

export async function updateTaskMessage(messageId: string, userId: string, content: string) {
  return await prisma.task_messages.update({
    where: {
      id: messageId,
      user_id: userId,
    },
    data: { content },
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
    },
  });
}
