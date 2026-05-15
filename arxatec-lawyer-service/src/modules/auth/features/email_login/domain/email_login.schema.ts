import { z } from 'zod';
import { AUTH_MESSAGES } from '../../../../../constants';

export const EmailLoginSchema = z.object({
  email: z
    .string({
      required_error: AUTH_MESSAGES.EMAIL_REQUIRED_ERROR,
    })
    .email({
      message: AUTH_MESSAGES.EMAIL_INVALID_FORMAT_ERROR,
    })
    .trim(),
  password: z
    .string({
      required_error: AUTH_MESSAGES.PASSWORD_REQUIRED_ERROR,
    })
    .min(8, AUTH_MESSAGES.PASSWORD_MIN_LENGTH_ERROR)
    .trim(),
});
