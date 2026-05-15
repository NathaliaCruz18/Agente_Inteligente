import { Preference } from 'mercadopago';
import { AppError } from '../../../../../../utils';
import { getStripeClient, getMPClient } from '../../../../../../infrastructure';
import { APP_URL, FRONTEND_URL, MP_WEBHOOK_URL } from '../../../../../../config';
import { BILLING_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { logger } from '../../../../../../config/logger';
import type { BuyPlanCheckout } from '../domain/checkout.types';
import type { CheckoutPayload } from '../domain/checkout.payload';
import {
  findPlanPriceForCheckout,
  findWorkspaceStripeCustomer,
  findActiveWorkspaceSubscription,
} from '../data/checkout.repository';

export async function checkoutService(
  payload: CheckoutPayload,
  workspace_id: string,
  user_id: string,
  user_email: string,
): Promise<BuyPlanCheckout> {
  logger.info(
    {
      workspace_id,
      user_id,
      plan_price_id: payload.plan_price_id,
      payment_provider: payload.payment_provider,
    },
    'Iniciando checkout',
  );

  const planPrice = await findPlanPriceForCheckout(payload.plan_price_id);
  if (!planPrice) {
    logger.warn({ plan_price_id: payload.plan_price_id }, 'plan_price no encontrado');
    throw new AppError(BILLING_MESSAGES.PLAN_PRICE_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  logger.info(
    {
      plan_price_id: planPrice.id,
      plan_id: planPrice.plan_id,
      amount: planPrice.amount,
      currency: planPrice.currency,
      active: planPrice.plan.active,
    },
    'plan_price encontrado',
  );

  if (!planPrice.plan.active) {
    logger.warn({ plan_id: planPrice.plan_id }, 'Plan inactivo');
    throw new AppError(BILLING_MESSAGES.PLAN_NOT_ACTIVE_ERROR, HttpStatusCodes.FORBIDDEN.code);
  }

  const currentSubscription = await findActiveWorkspaceSubscription(workspace_id);

  if (
    currentSubscription &&
    (currentSubscription.status === 'active' || currentSubscription.status === 'trialing')
  ) {
    // 1. Bloquear si es exactamente el mismo plan
    if (currentSubscription.plan_id === planPrice.plan_id) {
      throw new AppError(
        BILLING_MESSAGES.ALREADY_SUBSCRIBED_TO_PLAN_ERROR,
        HttpStatusCodes.CONFLICT.code,
      );
    }

    // 2. Determinar si es Upgrade o Downgrade comparando precios
    const currentAmount = currentSubscription.plan_price?.amount
      ? parseFloat(currentSubscription.plan_price.amount.toString())
      : 0;
    const requestedAmount = parseFloat(planPrice.amount);

    // DOWNGRADE: El plan que quiere es más barato que el que tiene
    if (requestedAmount < currentAmount) {
      logger.warn({ workspace_id }, 'Intento de downgrade bloqueado');
      throw new AppError(
        BILLING_MESSAGES.DOWNGRADE_NOT_ALLOWED_ERROR,
        HttpStatusCodes.BAD_REQUEST.code,
      );
    }

    // UPGRADE: El plan que quiere es más caro
    if (requestedAmount > currentAmount) {
      logger.info({ workspace_id }, 'Iniciando proceso de Upgrade');
    }
  }

  const frontendBase = FRONTEND_URL;
  logger.info({ frontendBase, app_url: APP_URL }, 'URLs de entorno');

  if (payload.payment_provider === 'mercadopago') {
    return checkoutWithMercadoPago({
      planPrice,
      workspace_id,
      user_id,
      user_email,
      frontendBase,
    });
  }

  return checkoutWithStripe({
    planPrice,
    workspace_id,
    user_id,
    user_email,
    frontendBase,
  });
}

async function checkoutWithStripe(params: {
  planPrice: NonNullable<Awaited<ReturnType<typeof findPlanPriceForCheckout>>>;
  workspace_id: string;
  user_id: string;
  user_email: string;
  frontendBase: string;
}): Promise<BuyPlanCheckout> {
  const { planPrice, workspace_id, user_id, user_email, frontendBase } = params;

  logger.info(
    { workspace_id, provider_price_id: planPrice.provider_price_id },
    'Checkout con Stripe',
  );

  if (!planPrice.provider_price_id) {
    logger.warn({ plan_price_id: planPrice.id }, 'provider_price_id ausente para Stripe');
    throw new AppError(
      BILLING_MESSAGES.STRIPE_PRICE_ID_REQUIRED_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  const customerRow = await findWorkspaceStripeCustomer(workspace_id);
  const customer = customerRow?.provider_customer_id;
  logger.info({ customer: customer ?? 'nuevo cliente', user_email }, 'Cliente Stripe resuelto');

  let session;
  try {
    const stripe = getStripeClient();
    session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price: planPrice.provider_price_id, quantity: 1 }],
      success_url: `${frontendBase}/compra/exitosa?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${frontendBase}/compra/fallida`,
      customer: customer ?? undefined,
      customer_email: customer ? undefined : user_email,
      metadata: {
        workspace_id,
        user_id,
        provider_price_id: planPrice.provider_price_id,
        plan_price_id: planPrice.id,
        plan_id: planPrice.plan_id,
      },
    });
  } catch (err) {
    logger.error(
      { err, workspace_id, provider_price_id: planPrice.provider_price_id },
      'Error al crear sesión de Stripe',
    );
    throw err;
  }

  logger.info({ session_id: session.id, has_url: Boolean(session.url) }, 'Sesión de Stripe creada');

  if (!session.url) {
    throw new AppError(
      BILLING_MESSAGES.CHECKOUT_URL_NOT_AVAILABLE_ERROR,
      HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
    );
  }

  return {
    session_id: session.id,
    checkout_url: session.url,
    payment_provider: 'stripe',
  };
}

async function checkoutWithMercadoPago(params: {
  planPrice: NonNullable<Awaited<ReturnType<typeof findPlanPriceForCheckout>>>;
  workspace_id: string;
  user_id: string;
  user_email: string;
  frontendBase: string;
}): Promise<BuyPlanCheckout> {
  const { planPrice, workspace_id, user_id, user_email, frontendBase } = params;

  const notificationUrl = MP_WEBHOOK_URL ?? undefined;

  logger.info(
    {
      workspace_id,
      plan_price_id: planPrice.id,
      unit_price: parseFloat(planPrice.amount),
      currency_id: planPrice.currency.toUpperCase(),
      notification_url: notificationUrl ?? 'no configurada',
      frontendBase,
    },
    'Checkout con MercadoPago',
  );

  let result;
  try {
    const mpClient = getMPClient();
    const preference = new Preference(mpClient);

    result = await preference.create({
      body: {
        items: [
          {
            id: planPrice.id,
            title: planPrice.plan.name,
            unit_price: parseFloat(planPrice.amount),
            quantity: 1,
            currency_id: planPrice.currency.toUpperCase(),
          },
        ],
        payer: {
          email: user_email,
        },
        back_urls: {
          success: `${frontendBase}/compra/exitosa`,
          failure: `${frontendBase}/compra/fallida`,
          pending: `${frontendBase}/compra/pendiente`,
        },
        notification_url: notificationUrl,
        external_reference: JSON.stringify({
          workspace_id,
          user_id,
          plan_price_id: planPrice.id,
          plan_id: planPrice.plan_id,
        }),
      },
    });
  } catch (err) {
    logger.error(
      { err, workspace_id, plan_price_id: planPrice.id },
      'Error al crear preferencia en MercadoPago',
    );
    throw err;
  }

  logger.info(
    { preference_id: result.id, has_init_point: Boolean(result.init_point) },
    'Preferencia de MP creada',
  );

  const checkoutUrl = result.init_point;
  if (!checkoutUrl) {
    throw new AppError(
      BILLING_MESSAGES.MP_CHECKOUT_URL_NOT_AVAILABLE_ERROR,
      HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
    );
  }

  return {
    session_id: result.id ?? '',
    checkout_url: checkoutUrl,
    payment_provider: 'mercadopago',
  };
}
