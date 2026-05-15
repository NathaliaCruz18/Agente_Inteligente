import { z } from 'zod';
import { RequestSchema } from './request.schema';

export type RequestRequest = z.infer<typeof RequestSchema>;

export interface RequestResponse {
  message: string;
}

export interface TemporaryRequestUser {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
}