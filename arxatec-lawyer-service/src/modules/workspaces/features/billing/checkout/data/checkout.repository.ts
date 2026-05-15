import prisma from '../../../../../../config/prisma_client';
import type { PlanPriceForCheckout, WorkspaceStripeCustomer } from '../domain/checkout.types';

export async function findPlanPriceForCheckout(
  plan_price_id: string,
): Promise<PlanPriceForCheckout | null> {
  const result = await prisma.plan_prices.findUnique({
    where: { id: plan_price_id },
    select: {
      id: true,
      plan_id: true,
      provider_price_id: true,
      amount: true,
      currency: true,
      plan: { select: { id: true, name: true, active: true } },
    },
  });
  if (!result) return null;
  return { ...result, amount: result.amount.toString() };
}

export async function findWorkspaceStripeCustomer(
  workspace_id: string,
): Promise<WorkspaceStripeCustomer | null> {
  return prisma.workspace_subscriptions.findUnique({
    where: { workspace_id },
    select: {
      provider_customer_id: true,
    },
  });
}

export async function findActiveWorkspaceSubscription(workspace_id: string) {
  return prisma.workspace_subscriptions.findUnique({
    where: { workspace_id },
    select: {
      id: true,
      plan_id: true,
      status: true,
      provider_subscription_id: true,
      plan_price: {
        select: { amount: true }
      }
    },
  });
}