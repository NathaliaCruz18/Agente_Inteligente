import prisma from '../../../../../../config/prisma_client';
import { toPrismaBillingInterval } from '../../../../../../infrastructure/mappers/plan';
import type { BillingInterval } from '../../../../../../types';

export async function validatePlanExists(plan_id: string) {
  const found = await prisma.plans.findUnique({
    where: { id: plan_id },
    select: { id: true },
  });

  return found !== null;
}

export async function validateProviderPriceIdExists(provider_price_id: string) {
  const found = await prisma.plan_prices.findFirst({
    where: { provider_price_id },
    select: { id: true },
  });

  return found !== null;
}

export async function createPlanPrice(input: {
  plan_id: string;
  currency: string;
  amount: number;
  interval: BillingInterval;
  is_intro: boolean;
  starts_at?: Date;
  ends_at?: Date;
  provider_price_id?: string;
}) {
  await prisma.plan_prices.create({
    data: {
      plan_id: input.plan_id,
      currency: input.currency,
      amount: input.amount,
      interval: toPrismaBillingInterval(input.interval),
      is_intro: input.is_intro,
      starts_at: input.starts_at ?? undefined,
      ends_at: input.ends_at ?? undefined,
      provider_price_id: input.provider_price_id ?? undefined,
    },
    select: { id: true },
  });
}