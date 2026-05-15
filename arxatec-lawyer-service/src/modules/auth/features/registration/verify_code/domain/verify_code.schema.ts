import { z } from 'zod';
import { AUTH_MESSAGES } from '../../../../../../constants';

export const VerifyCodeSchema = z.object({
  code: z
    .string({ required_error: AUTH_MESSAGES.CODE_REQUIRED_ERROR })
    .trim()
    .length(4, AUTH_MESSAGES.CODE_MIN_LENGTH_ERROR)
    .regex(/^\d{4}$/, AUTH_MESSAGES.CODE_PATTERN_ERROR),

  email: z
    .string({ required_error: AUTH_MESSAGES.EMAIL_REQUIRED_ERROR })
    .trim()
    .email({
      message: AUTH_MESSAGES.EMAIL_INVALID_FORMAT_ERROR,
    }),
});