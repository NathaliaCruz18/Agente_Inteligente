import prisma from '../../../../../../config/prisma_client';

export async function findPriceById(id: string) {
  return await prisma.plan_prices.findUnique({
    where: { id },
  });
}

export async function hasSubscriptions(priceId: string) {
  const count = await prisma.workspace_subscriptions.count({
    where: { plan_price_id: priceId },
  });
  return count > 0;
}

export async function deletePrice(id: string) {
  await prisma.plan_prices.delete({
    where: { id },
  });
}
