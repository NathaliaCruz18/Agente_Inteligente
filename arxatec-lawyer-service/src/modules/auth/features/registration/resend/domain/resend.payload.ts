import { z } from 'zod';
import { ResendSchema } from './resend.schema';

export type ResendRequest = z.infer<typeof ResendSchema>;

export interface ResendResponse {
  message: string;
}
