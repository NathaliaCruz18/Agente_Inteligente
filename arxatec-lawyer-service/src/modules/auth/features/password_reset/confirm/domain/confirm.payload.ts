import { z } from 'zod';
import { ConfirmSchema } from './confirm.schema';

export type ConfirmRequest = z.infer<typeof ConfirmSchema>;

export interface ConfirmResponse {
  message: string;
}
