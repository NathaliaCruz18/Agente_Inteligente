import { z } from 'zod';
import { AUTH_MESSAGES } from '../../../../../../constants';

export const ConfirmSchema = z
  .object({
    email: z
      .string({ required_error: AUTH_MESSAGES.EMAIL_REQUIRED_ERROR })
      .trim()
      .email({ message: AUTH_MESSAGES.EMAIL_INVALID_FORMAT_ERROR }),

    password: z
      .string({ required_error: AUTH_MESSAGES.PASSWORD_REQUIRED_ERROR })
      .trim()
      .min(8, AUTH_MESSAGES.PASSWORD_MIN_LENGTH_ERROR),

    confirm_password: z
      .string({
        required_error: AUTH_MESSAGES.CONFIRM_PASSWORD_REQUIRED_ERROR,
      })
      .trim()
      .min(8, AUTH_MESSAGES.PASSWORD_MIN_LENGTH_ERROR),
  })
  .superRefine((val, ctx) => {
    if (val.password !== val.confirm_password) {
      ctx.addIssue({
        code: 'custom',
        path: ['confirm_password'],
        message: AUTH_MESSAGES.PASSWORD_CONFIRMATION_NOT_MATCH_ERROR,
      });
    }
  });