import { z } from 'zod';
import { BILLING_MESSAGES } from '../../../../../../constants';

export const CheckoutSchema = z.object({
  plan_price_id: z.string().uuid({ message: BILLING_MESSAGES.PLAN_PRICE_NOT_FOUND_ERROR }),
  payment_provider: z.enum(['stripe', 'mercadopago']).default('stripe'),
});
