import { z } from 'zod';
import { EmailLoginSchema } from './email_login.schema';
import { LoginUser } from './email_login.types';

export type EmailLoginRequest = z.infer<typeof EmailLoginSchema>;

export interface EmailLoginResponse {
  user: LoginUser;
  token: string;
}
