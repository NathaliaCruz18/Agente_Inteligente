import { z } from 'zod';
import { CheckoutSchema } from './checkout.schema';

export type CheckoutPayload = z.infer<typeof CheckoutSchema>;
