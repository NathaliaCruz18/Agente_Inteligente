import { z } from 'zod';
import { AUTH_MESSAGES } from '../../../../../../constants';

export const ResendSchema = z.object({
  email: z
    .string({ required_error: AUTH_MESSAGES.EMAIL_REQUIRED_ERROR })
    .trim()
    .email({
      message: AUTH_MESSAGES.EMAIL_INVALID_FORMAT_ERROR,
    }),
});