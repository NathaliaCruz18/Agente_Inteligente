import prisma from '../../../../../../config/prisma_client';

export async function findPriceById(id: string) {
  return await prisma.plan_prices.findUnique({
    where: { id },
    include: {
      plan: true,
    },
  });
}
