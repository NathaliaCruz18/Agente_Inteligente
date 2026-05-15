import { z } from 'zod';
import { VerifyCodeSchema } from './verify_code.schema';

export type VerifyCodeRequest = z.infer<typeof VerifyCodeSchema>;

export interface VerifyCodeResponse {
  message: string;
}
