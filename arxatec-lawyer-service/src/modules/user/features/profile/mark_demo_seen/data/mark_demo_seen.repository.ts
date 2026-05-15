import prisma from '../../../../../../config/prisma_client';

export async function markDemoSeenById(userId: string) {
  await prisma.users.update({
    where: { id: userId },
    data: { has_seen_demo: true },
  });
}
