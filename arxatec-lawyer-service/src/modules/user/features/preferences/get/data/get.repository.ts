import prisma from '../../../../../../config/prisma_client';

export async function getPreference(userId: string) {
  return prisma.preferences.findUnique({
    where: { user_id: userId },
    select: {
      id: true,
      user_id: true,
      country: true,
      theme: true,
      timezone: true,
    },
  });
}
