import prisma from '../../../../../../config/prisma_client';

export async function updatePassword(email: string, password: string): Promise<boolean> {
  const result = await prisma.users.updateMany({
    where: { email },
    data: { password },
  });
  return result.count > 0;
}