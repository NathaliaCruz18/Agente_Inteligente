import Stripe from 'stripe';
import { logger } from '../../../../../config/logger';
import {
  createPayment,
  findPlanPriceByProviderPriceId,
  findWorkspaceSubscriptionByProviderSubscriptionId,
  updateWorkspaceSubscriptionByProviderSubscriptionId,
  upsertInvoice,
  upsertWorkspaceSubscription,
} from '../data/handle_event.repository';

type SubscriptionStatus = 'trialing' | 'active' | 'past_due' | 'canceled';
type InvoiceStatus = 'draft' | 'open' | 'paid' | 'void' | 'uncollectible';

function centsToDecimal(amountInCents: number): string {
  return (amountInCents / 100).toFixed(2);
}

function unixToDate(unix: number | null | undefined): Date | null {
  return unix ? new Date(unix * 1000) : null;
}

function toSubscriptionStatus(stripeStatus: string): SubscriptionStatus {
  const map: Record<string, SubscriptionStatus> = {
    trialing: 'trialing',
    active: 'active',
    past_due: 'past_due',
    canceled: 'canceled',
  };
  return map[stripeStatus] ?? 'past_due';
}

function toInvoiceStatus(stripeStatus: string | null): InvoiceStatus {
  const map: Record<string, InvoiceStatus> = {
    draft: 'draft',
    open: 'open',
    paid: 'paid',
    void: 'void',
    uncollectible: 'uncollectible',
  };
  return map[stripeStatus ?? ''] ?? 'open';
}

type InvoiceParentPath = {
  parent?: {
    subscription_details?: {
      subscription?: string | { id: string } | null;
    } | null;
  } | null;
};

function extractProviderSubscriptionId(
  invoice: Stripe.Invoice & InvoiceParentPath & { subscription?: string | { id: string } | null },
): string | null {
  const sub = invoice.subscription ?? invoice.parent?.subscription_details?.subscription ?? null;
  return typeof sub === 'string' ? sub : (sub?.id ?? null);
}

export async function handleEventService(event: Stripe.Event): Promise<void> {
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;

      const workspace_id = session.metadata?.workspace_id;
      const user_id = session.metadata?.user_id;
      const provider_price_id = session.metadata?.provider_price_id;

      if (!workspace_id || !user_id || !provider_price_id) {
        logger.warn({ event: event.type }, 'Metadata incompleta en checkout.session.completed');
        return;
      }

      const planPrice = await findPlanPriceByProviderPriceId(provider_price_id);
      if (!planPrice) {
        logger.warn({ provider_price_id }, 'Plan price no encontrado');
        return;
      }

      const provider_customer_id =
        typeof session.customer === 'string' ? session.customer : null;
      const provider_subscription_id =
        typeof session.subscription === 'string' ? session.subscription : null;

      await upsertWorkspaceSubscription({
        workspace_id,
        user_id,
        plan_id: planPrice.plan_id,
        plan_price_id: planPrice.id,
        provider_customer_id,
        provider_subscription_id,
        status: 'active',
        current_period_start: null,
        current_period_end: null,
        trial_end: null,
      });

      logger.info({ workspace_id, user_id }, 'Suscripción creada desde checkout');
      return;
    }

    case 'customer.subscription.updated': {
      const subscription = event.data.object as Stripe.Subscription;
      const firstItem = subscription.items.data[0];

      await updateWorkspaceSubscriptionByProviderSubscriptionId(subscription.id, {
        status: toSubscriptionStatus(subscription.status),
        current_period_start: unixToDate(firstItem?.current_period_start),
        current_period_end: unixToDate(firstItem?.current_period_end),
        cancel_at_period_end: subscription.cancel_at_period_end,
        trial_end: unixToDate(subscription.trial_end),
        canceled_at: unixToDate(subscription.canceled_at),
        ended_at: unixToDate(subscription.ended_at),
      });

      logger.info({ provider_subscription_id: subscription.id, status: subscription.status }, 'Suscripción actualizada');
      return;
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription;

      await updateWorkspaceSubscriptionByProviderSubscriptionId(subscription.id, {
        status: 'canceled',
        canceled_at: unixToDate(subscription.canceled_at) ?? new Date(),
        ended_at: unixToDate(subscription.ended_at) ?? new Date(),
      });

      logger.info({ provider_subscription_id: subscription.id }, 'Suscripción cancelada');
      return;
    }

    case 'invoice.paid': {
      const rawInvoice = event.data.object as Stripe.Invoice &
        InvoiceParentPath & {
          subscription?: string | { id: string } | null;
        };

      const provider_subscription_id = extractProviderSubscriptionId(rawInvoice);
      if (!provider_subscription_id) return;

      const subscription =
        await findWorkspaceSubscriptionByProviderSubscriptionId(provider_subscription_id);
      if (!subscription) return;

      if (!rawInvoice.id) return;

      const currency = rawInvoice.currency?.toUpperCase();
      if (!currency) return;

      const amount = centsToDecimal(rawInvoice.amount_paid ?? 0);
      const paidAt = unixToDate(rawInvoice.status_transitions?.paid_at) ?? new Date();

      const invoice = await upsertInvoice({
        subscription_id: subscription.id,
        user_id: subscription.user_id,
        provider_invoice_id: rawInvoice.id,
        status: toInvoiceStatus(rawInvoice.status ?? null),
        currency,
        amount,
        tax: null,
        period_start: unixToDate(rawInvoice.period_start),
        period_end: unixToDate(rawInvoice.period_end),
        due_date: rawInvoice.due_date ? new Date(rawInvoice.due_date * 1000) : null,
        paid_at: paidAt,
        hosted_invoice_url: rawInvoice.hosted_invoice_url ?? null,
        invoice_pdf: rawInvoice.invoice_pdf ?? null,
      });

      try {
        await createPayment({
          subscription_id: subscription.id,
          invoice_id: invoice.id,
          provider_payment_id: rawInvoice.id,
          status: 'succeeded',
          currency,
          amount,
          paid_at: paidAt,
        });
      } catch (err) {
        logger.warn({ provider_invoice_id: rawInvoice.id, err }, 'Pago duplicado ignorado');
      }

      logger.info({ invoice_id: invoice.id, subscription_id: subscription.id }, 'Pago registrado');
      return;
    }

    case 'invoice.payment_failed': {
      const rawInvoice = event.data.object as Stripe.Invoice &
        InvoiceParentPath & {
          subscription?: string | { id: string } | null;
        };

      const provider_subscription_id = extractProviderSubscriptionId(rawInvoice);
      if (!provider_subscription_id) return;

      const subscription =
        await findWorkspaceSubscriptionByProviderSubscriptionId(provider_subscription_id);
      if (!subscription) return;

      if (!rawInvoice.id) return;

      const currency = rawInvoice.currency?.toUpperCase();
      if (!currency) return;

      const amount = centsToDecimal(rawInvoice.amount_due ?? 0);

      const invoice = await upsertInvoice({
        subscription_id: subscription.id,
        user_id: subscription.user_id,
        provider_invoice_id: rawInvoice.id,
        status: toInvoiceStatus(rawInvoice.status ?? null),
        currency,
        amount,
        tax: null,
        period_start: unixToDate(rawInvoice.period_start),
        period_end: unixToDate(rawInvoice.period_end),
        due_date: rawInvoice.due_date ? new Date(rawInvoice.due_date * 1000) : null,
        paid_at: null,
        hosted_invoice_url: rawInvoice.hosted_invoice_url ?? null,
        invoice_pdf: rawInvoice.invoice_pdf ?? null,
      });

      try {
        await createPayment({
          subscription_id: subscription.id,
          invoice_id: invoice.id,
          provider_payment_id: `${rawInvoice.id}_failed_${Date.now()}`,
          status: 'failed',
          currency,
          amount,
          paid_at: null,
        });
      } catch (err) {
        logger.warn({ provider_invoice_id: rawInvoice.id, err }, 'Error registrando pago fallido');
      }

      await updateWorkspaceSubscriptionByProviderSubscriptionId(provider_subscription_id, {
        status: 'past_due',
      });

      logger.warn({ invoice_id: invoice.id, subscription_id: subscription.id }, 'Pago fallido registrado');
      return;
    }

    default:
      return;
  }
}
