import prisma from '../../../../../config/prisma_client';
import type {
  CreatePaymentInput,
  PlanPriceSummary,
  UpsertInvoiceInput,
  UpsertWorkspaceSubscriptionInput,
  WorkspaceSubscriptionSummary,
} from '../domain/handle_event.types';

export async function findPlanPriceById(plan_price_id: string): Promise<PlanPriceSummary | null> {
  const result = await prisma.plan_prices.findUnique({
    where: { id: plan_price_id },
    select: { id: true, plan_id: true, amount: true, currency: true },
  });

  if (!result) return null;

  return {
    ...result,
    amount: result.amount.toString(),
  };
}

export async function upsertWorkspaceSubscription(
  input: UpsertWorkspaceSubscriptionInput,
): Promise<{ id: string }> {
  return prisma.workspace_subscriptions.upsert({
    where: { workspace_id: input.workspace_id },
    create: {
      workspace_id: input.workspace_id,
      user_id: input.user_id,
      plan_id: input.plan_id,
      plan_price_id: input.plan_price_id ?? undefined,
      provider_customer_id: input.provider_customer_id ?? undefined,
      provider_subscription_id: input.provider_subscription_id ?? undefined,
      status: input.status,
      current_period_start: input.current_period_start ?? undefined,
      current_period_end: input.current_period_end ?? undefined,
      trial_end: input.trial_end ?? undefined,
    },
    update: {
      user_id: input.user_id,
      plan_id: input.plan_id,
      plan_price_id: input.plan_price_id ?? undefined,
      provider_customer_id: input.provider_customer_id ?? undefined,
      provider_subscription_id: input.provider_subscription_id ?? undefined,
      status: input.status,
      current_period_start: input.current_period_start ?? undefined,
      current_period_end: input.current_period_end ?? undefined,
      trial_end: input.trial_end ?? undefined,
    },
    select: { id: true },
  });
}

export async function findWorkspaceSubscriptionByWorkspaceId(
  workspace_id: string,
): Promise<WorkspaceSubscriptionSummary | null> {
  return prisma.workspace_subscriptions.findUnique({
    where: { workspace_id },
    select: { id: true, user_id: true },
  });
}

export async function upsertInvoice(input: UpsertInvoiceInput): Promise<{ id: string }> {
  return prisma.invoices.upsert({
    where: { provider_invoice_id: input.provider_invoice_id },
    create: {
      subscription_id: input.subscription_id,
      user_id: input.user_id,
      provider_invoice_id: input.provider_invoice_id,
      status: input.status,
      currency: input.currency,
      amount: input.amount as never,
      tax: (input.tax ?? undefined) as never,
      period_start: input.period_start ?? undefined,
      period_end: input.period_end ?? undefined,
      due_date: input.due_date ?? undefined,
      paid_at: input.paid_at ?? undefined,
      hosted_invoice_url: input.hosted_invoice_url ?? undefined,
      invoice_pdf: input.invoice_pdf ?? undefined,
    },
    update: {
      status: input.status,
      amount: input.amount as never,
      paid_at: input.paid_at ?? undefined,
      hosted_invoice_url: input.hosted_invoice_url ?? undefined,
    },
    select: { id: true },
  });
}

export async function createPayment(input: CreatePaymentInput): Promise<void> {
  await prisma.payments.create({
    data: {
      subscription_id: input.subscription_id,
      invoice_id: input.invoice_id,
      provider_payment_id: input.provider_payment_id,
      status: input.status,
      currency: input.currency.toUpperCase(),
      amount: input.amount as never,
      paid_at: input.paid_at ?? undefined,
    },
    select: { id: true },
  });
}
