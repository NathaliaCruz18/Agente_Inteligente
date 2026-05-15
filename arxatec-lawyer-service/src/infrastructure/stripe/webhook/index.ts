import type { Request } from 'express';
import type Stripe from 'stripe';
import { STRIPE_WEBHOOK_SECRET } from '../../../config';
import { getStripeClient } from '..';
import { STRIPE_MESSAGES } from '../../../constants';

export function constructStripeEvent(req: Request): Stripe.Event {
  if (!STRIPE_WEBHOOK_SECRET) {
    throw new Error(STRIPE_MESSAGES.WEBHOOK_SECRET_NOT_CONFIGURED_ERROR);
  }

  const signature = req.headers['stripe-signature'];
  const sig = Array.isArray(signature) ? signature[0] : signature;

  if (!sig) {
    throw new Error(STRIPE_MESSAGES.INVALID_WEBHOOK_SIGNATURE_ERROR);
  }

  const rawBody = req.body;

  if (!Buffer.isBuffer(rawBody)) {
    throw new Error(STRIPE_MESSAGES.INVALID_WEBHOOK_BODY_ERROR);
  }

  const stripe = getStripeClient();
  return stripe.webhooks.constructEvent(rawBody, sig, STRIPE_WEBHOOK_SECRET);
}
