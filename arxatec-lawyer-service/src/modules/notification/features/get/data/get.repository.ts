import prisma from '../../../../../config/prisma_client';

export async function getNotificationsByUser(id: string) {
  const notifications = await prisma.notifications.findMany({
    where: { receiver_id: id },
    orderBy: { created_at: 'desc' },
  });
  return notifications;
}
