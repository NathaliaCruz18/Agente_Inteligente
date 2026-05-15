import prisma from '../../../../../config/prisma_client';

export async function deleteNotificationById(
  id: string,
  userId: string,
): Promise<{ count: number }> {
  const result = await prisma.notifications.deleteMany({
    where: {
      id,
      receiver_id: userId,
    },
  });

  return { count: result.count };
}

export async function validateNotificationOwner(
  notificationId: string,
  userId: string,
): Promise<boolean> {
  const notification = await prisma.notifications.findFirst({
    where: {
      id: notificationId,
      receiver_id: userId,
    },
    select: { id: true },
  });

  return !!notification;
}
