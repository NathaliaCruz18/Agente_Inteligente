import { z } from 'zod';
import { ChangePasswordSchema } from './change_password.schema';

export type ChangePasswordRequest = z.infer<typeof ChangePasswordSchema>;
