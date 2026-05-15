import prisma from '../../../../../../config/prisma_client';
import type { UpdatePayload } from '../domain/update.payload';

export async function findPriceById(id: string) {
  return await prisma.plan_prices.findUnique({
    where: { id },
    select: { id: true },
  });
}

export async function validateProviderPriceIdExists(provider_price_id: string, excludeId: string) {
  const found = await prisma.plan_prices.findFirst({
    where: {
      provider_price_id,
      id: { not: excludeId },
    },
    select: { id: true },
  });

  return found !== null;
}

export async function updatePlanPrice(id: string, payload: UpdatePayload) {
  await prisma.plan_prices.update({
    where: { id },
    data: {
      currency: payload.currency,
      amount: payload.amount ? Number(payload.amount) : undefined,
      interval: payload.interval as never,
      is_intro: payload.is_intro,
      starts_at: payload.starts_at === null ? null : payload.starts_at,
      ends_at: payload.ends_at === null ? null : payload.ends_at,
      provider_price_id: payload.provider_price_id,
    },
  });
}
