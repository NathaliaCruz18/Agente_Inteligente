import prisma from '../../../../../../config/prisma_client';

export async function getUserTheme(userId: string) {
  return prisma.preferences.findUnique({
    where: { user_id: userId },
    select: {
      theme: true,
    },
  });
}

