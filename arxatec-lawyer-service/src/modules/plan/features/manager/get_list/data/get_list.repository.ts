import prisma from '../../../../../../config/prisma_client';

export async function getPlans() {
  return await prisma.plans.findMany({
    include: {
      prices: true,
    },
    orderBy: {
      created_at: 'asc',
    },
  });
}
