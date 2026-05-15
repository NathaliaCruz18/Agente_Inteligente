import prisma from '../../../config/prisma_client';
import {
  toPrismaBillingInterval,
  toPrismaPlanCode,
} from '../../../infrastructure/mappers/plan';
import type { PlanSeedInput } from '../../../types';

export async function hasAnyPlans(): Promise<boolean> {
  const plansCount = await prisma.plans.count();
  return plansCount > 0;
}

export async function createPlanWithPrices(planData: PlanSeedInput) {
  const { prices, ...planFields } = planData;

  const plan = await prisma.plans.upsert({
    where: { code: toPrismaPlanCode(planFields.code) },
    update: {
      code: toPrismaPlanCode(planFields.code),
      name: planFields.name,
      description: planFields.description,
      max_users: planFields.max_users,
      cases_limit: planFields.cases_limit,
      storage_limit: planFields.storage_limit,
      credits_limit: planFields.credits_limit,
      word_addin: planFields.word_addin,
      provider_product_id: planFields.provider_product_id,
    },
    create: {
      code: toPrismaPlanCode(planFields.code),
      name: planFields.name,
      description: planFields.description,
      max_users: planFields.max_users,
      cases_limit: planFields.cases_limit,
      storage_limit: planFields.storage_limit,
      credits_limit: planFields.credits_limit,
      word_addin: planFields.word_addin,
      provider_product_id: planFields.provider_product_id,
    },
  });

  for (const priceData of prices) {
    await prisma.plan_prices.upsert({
      where: { provider_price_id: priceData.provider_price_id },
      update: {
        plan_id: plan.id,
        currency: priceData.currency,
        amount: priceData.amount,
        interval: toPrismaBillingInterval(priceData.interval),
        provider_price_id: priceData.provider_price_id,
      },
      create: {
        plan_id: plan.id,
        currency: priceData.currency,
        amount: priceData.amount,
        interval: toPrismaBillingInterval(priceData.interval),
        provider_price_id: priceData.provider_price_id,
      },
    });
  }

  return plan;
}

export async function clearPlans() {
  await prisma.plan_prices.deleteMany();
  await prisma.plans.deleteMany();
}