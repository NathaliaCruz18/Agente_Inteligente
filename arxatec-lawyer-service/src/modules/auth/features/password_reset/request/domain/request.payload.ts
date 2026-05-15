import { z } from 'zod';
import { RequestSchema } from './request.schema';

export type RequestRequest = z.infer<typeof RequestSchema>;

export interface RequestResponse {
  message: string;
}
