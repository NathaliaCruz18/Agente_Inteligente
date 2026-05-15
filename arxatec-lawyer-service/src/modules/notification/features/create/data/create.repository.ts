import prisma from '../../../../../config/prisma_client';
import { CreateRequest } from '../domain/create.payload';

export async function createNotification(data: CreateRequest) {
  return prisma.notifications.create({
    data: {
      title: data.title,
      description: data.description,
      type: data.type,
      receiver_id: data.receiverId,
      sender_id: data.senderId ?? null,
      url: data.url ?? null,
    },
  });
}

export async function validateReceiversExist(receiverIds: string[]): Promise<string[]> {
  const users = await prisma.users.findMany({
    where: { id: { in: receiverIds } },
    select: { id: true },
  });

  return users.map((user) => user.id);
}
