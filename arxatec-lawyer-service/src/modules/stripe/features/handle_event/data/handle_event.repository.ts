import prisma from '../../../../../config/prisma_client';

type SubscriptionStatus = 'trialing' | 'active' | 'past_due' | 'canceled';
type InvoiceStatus = 'draft' | 'open' | 'paid' | 'void' | 'uncollectible';
type PaymentStatus = 'pending' | 'succeeded' | 'failed' | 'refunded' | 'canceled';

export async function findPlanPriceByProviderPriceId(
  provider_price_id: string,
): Promise<{ id: string; plan_id: string } | null> {
  return prisma.plan_prices.findFirst({
    where: { provider_price_id },
    select: { id: true, plan_id: true },
  });
}

export async function upsertWorkspaceSubscription(input: {
  workspace_id: string;
  user_id: string;
  plan_id: string;
  plan_price_id: string | null;
  provider_customer_id: string | null;
  provider_subscription_id: string | null;
  status: SubscriptionStatus;
  current_period_start: Date | null;
  current_period_end: Date | null;
  trial_end: Date | null;
}): Promise<{ id: string }> {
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

export async function updateWorkspaceSubscriptionByProviderSubscriptionId(
  provider_subscription_id: string,
  data: {
    status?: SubscriptionStatus;
    current_period_start?: Date | null;
    current_period_end?: Date | null;
    cancel_at_period_end?: boolean;
    trial_end?: Date | null;
    canceled_at?: Date | null;
    ended_at?: Date | null;
  },
): Promise<void> {
  await prisma.workspace_subscriptions.updateMany({
    where: { provider_subscription_id },
    data,
  });
}

export async function findWorkspaceSubscriptionByProviderSubscriptionId(
  provider_subscription_id: string,
): Promise<{ id: string; user_id: string } | null> {
  return prisma.workspace_subscriptions.findFirst({
    where: { provider_subscription_id },
    select: { id: true, user_id: true },
  });
}

export async function upsertInvoice(input: {
  subscription_id: string;
  user_id: string;
  provider_invoice_id: string;
  status: InvoiceStatus;
  currency: string;
  amount: string;
  tax: string | null;
  period_start: Date | null;
  period_end: Date | null;
  due_date: Date | null;
  paid_at: Date | null;
  hosted_invoice_url: string | null;
  invoice_pdf: string | null;
}): Promise<{ id: string }> {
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
      tax: (input.tax ?? undefined) as never,
      paid_at: input.paid_at ?? undefined,
      hosted_invoice_url: input.hosted_invoice_url ?? undefined,
      invoice_pdf: input.invoice_pdf ?? undefined,
    },
    select: { id: true },
  });
}

export async function createPayment(input: {
  subscription_id: string;
  invoice_id: string;
  provider_payment_id: string;
  status: PaymentStatus;
  currency: string;
  amount: string;
  paid_at: Date | null;
}): Promise<void> {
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
