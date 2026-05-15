import prisma from '../../../../../../config/prisma_client';

export async function getPricesByPlan(planId: string) {
  return await prisma.plan_prices.findMany({
    where: { plan_id: planId },
    orderBy: {
      created_at: 'desc',
    },
  });
}
