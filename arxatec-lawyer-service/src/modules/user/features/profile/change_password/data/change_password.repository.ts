import prisma from '../../../../../../config/prisma_client';

export async function getUserPassword(userId: string): Promise<string | null> {
  const user = await prisma.users.findUnique({
    where: { id: userId },
    select: { password: true },
  });
  return user?.password ?? null;
}

export async function updateUserPassword(userId: string, passwordHash: string): Promise<void> {
  await prisma.users.update({
    where: { id: userId },
    data: { password: passwordHash },
  });
}
