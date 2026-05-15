import prisma from '../../../../../../config/prisma_client';

export async function findPlanById(id: string) {
  return await prisma.plans.findUnique({
    where: { id },
    include: {
      prices: true,
    },
  });
}
