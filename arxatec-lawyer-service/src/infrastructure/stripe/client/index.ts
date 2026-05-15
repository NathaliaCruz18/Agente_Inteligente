import Stripe from 'stripe';
import { STRIPE_SECRET_KEY } from '../../../config';
import { STRIPE_MESSAGES } from '../../../constants';

let stripeClient: Stripe | null = null;

export function getStripeClient(): Stripe {
  if (!STRIPE_SECRET_KEY) {
    throw new Error(STRIPE_MESSAGES.SECRET_KEY_NOT_CONFIGURED_ERROR);
  }

  if (!stripeClient) {
    stripeClient = new Stripe(STRIPE_SECRET_KEY, {
      typescript: true,
    });
  }

  return stripeClient;
}
