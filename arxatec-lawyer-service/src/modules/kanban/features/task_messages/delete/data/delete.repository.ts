import prisma from '../../../../../../config/prisma_client';

export async function deleteTaskMessage(messageId: string, userId: string) {
  return await prisma.task_messages.delete({
    where: {
      id: messageId,
      user_id: userId,
    },
  });
}

export async function getMessageOwner(messageId: string) {
  return await prisma.task_messages.findUnique({
    where: { id: messageId },
    select: { user_id: true, task_id: true },
  });
}
