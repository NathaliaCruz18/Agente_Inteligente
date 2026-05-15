import { Payment } from 'mercadopago';
import { getMPClient } from '../../../../../infrastructure';
import { logger } from '../../../../../config/logger';
import {
  createPayment,
  findPlanPriceById,
  findWorkspaceSubscriptionByWorkspaceId,
  upsertInvoice,
  upsertWorkspaceSubscription,
} from '../data/handle_event.repository';
import type {
  HandleEventNormalized,
  MPExternalReference,
  MercadoPagoWebhookBody,
} from '../domain/handle_event.types';

function parseExternalReference(raw: string | null | undefined): MPExternalReference {
  if (!raw) return {};

  try {
    return JSON.parse(raw) as MPExternalReference;
  } catch {
    return {};
  }
}

function normalizeHandleEvent(event: MercadoPagoWebhookBody): HandleEventNormalized {
  const eventKind =
    event.type === 'payment' || event.topic === 'payment'
      ? 'payment'
      : event.type === 'merchant_order' || event.topic === 'merchant_order'
        ? 'merchant_order'
        : 'unknown';

  const paymentId =
    event.data?.id ??
    (typeof event.resource === 'string' && /^\d+$/.test(event.resource) ? event.resource : null);

  return {
    event_kind: eventKind,
    payment_id: paymentId,
    raw: event,
  };
}

export async function handleEventService(event: MercadoPagoWebhookBody): Promise<void> {
  const normalized = normalizeHandleEvent(event);

  if (normalized.event_kind !== 'payment') return;

  if (!normalized.payment_id) {
    logger.warn({ event }, 'Webhook de MP sin payment id');
    return;
  }

  const mpClient = getMPClient();
  const paymentClient = new Payment(mpClient);

  let payment;
  try {
    payment = await paymentClient.get({ id: normalized.payment_id });
  } catch (err) {
    logger.warn({ paymentId: normalized.payment_id, err }, 'Error consultando pago en MercadoPago');
    return;
  }

  if (!payment) return;

  const ref = parseExternalReference(payment.external_reference ?? null);
  const { workspace_id, user_id, plan_price_id, plan_id } = ref;

  if (!workspace_id || !user_id || !plan_price_id || !plan_id) {
    logger.warn(
      { paymentId: normalized.payment_id, ref },
      'external_reference incompleto en pago de MercadoPago',
    );
    return;
  }

  const status = payment.status;

  if (status === 'approved') {
    const planPrice = await findPlanPriceById(plan_price_id);
    if (!planPrice) {
      logger.warn({ plan_price_id }, 'plan_price no encontrado para pago de MP');
      return;
    }

    const paidAt = payment.date_approved ? new Date(payment.date_approved) : new Date();
    const currency = (payment.currency_id ?? planPrice.currency).toUpperCase();
    const amount = payment.transaction_amount?.toFixed(2) ?? planPrice.amount;
    const providerPaymentId = String(payment.id);

    const subscription = await upsertWorkspaceSubscription({
      workspace_id,
      user_id,
      plan_id,
      plan_price_id,
      provider_customer_id: payment.payer?.id ? String(payment.payer.id) : null,
      provider_subscription_id: providerPaymentId,
      status: 'active',
      current_period_start: paidAt,
      current_period_end: null,
      trial_end: null,
    });

    const invoice = await upsertInvoice({
      subscription_id: subscription.id,
      user_id,
      provider_invoice_id: `mp_${providerPaymentId}`,
      status: 'paid',
      currency,
      amount,
      tax: null,
      period_start: paidAt,
      period_end: null,
      due_date: null,
      paid_at: paidAt,
      hosted_invoice_url: null,
      invoice_pdf: null,
    });

    try {
      await createPayment({
        subscription_id: subscription.id,
        invoice_id: invoice.id,
        provider_payment_id: providerPaymentId,
        status: 'succeeded',
        currency,
        amount,
        paid_at: paidAt,
      });
    } catch (err) {
      logger.warn({ providerPaymentId, err }, 'Pago duplicado de MP ignorado');
    }

    logger.info({ workspace_id, user_id, providerPaymentId }, 'Pago de MP registrado');
    return;
  }

  if (status === 'rejected' || status === 'cancelled') {
    const existingSub = await findWorkspaceSubscriptionByWorkspaceId(workspace_id);
    if (!existingSub) return;

    const currency = (payment.currency_id ?? 'USD').toUpperCase();
    const amount = payment.transaction_amount?.toFixed(2) ?? '0.00';
    const providerPaymentId = String(payment.id);

    const invoice = await upsertInvoice({
      subscription_id: existingSub.id,
      user_id,
      provider_invoice_id: `mp_${providerPaymentId}_failed`,
      status: 'open',
      currency,
      amount,
      tax: null,
      period_start: null,
      period_end: null,
      due_date: null,
      paid_at: null,
      hosted_invoice_url: null,
      invoice_pdf: null,
    });

    try {
      await createPayment({
        subscription_id: existingSub.id,
        invoice_id: invoice.id,
        provider_payment_id: `${providerPaymentId}_failed_${Date.now()}`,
        status: 'failed',
        currency,
        amount,
        paid_at: null,
      });
    } catch (err) {
      logger.warn({ providerPaymentId, err }, 'Error registrando pago fallido de MP');
    }

    logger.warn({ workspace_id, providerPaymentId }, 'Pago de MP fallido registrado');
  }

  // TODO: soportar más estados de Mercado Pago si el flujo de negocio lo requiere.
  // TODO: validar monto esperado vs monto recibido para endurecer el billing.
}