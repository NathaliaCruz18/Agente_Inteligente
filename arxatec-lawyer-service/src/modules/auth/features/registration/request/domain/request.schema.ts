import { z } from 'zod';
import { AUTH_MESSAGES } from '../../../../../../constants';

export const RequestSchema = z
  .object({
    first_name: z
      .string({ required_error: AUTH_MESSAGES.FIRST_NAME_REQUIRED_ERROR })
      .trim()
      .min(2, AUTH_MESSAGES.FIRST_NAME_MIN_LENGTH_ERROR),

    last_name: z
      .string({ required_error: AUTH_MESSAGES.LAST_NAME_REQUIRED_ERROR })
      .trim()
      .min(2, AUTH_MESSAGES.LAST_NAME_MIN_LENGTH_ERROR),

    email: z
      .string({ required_error: AUTH_MESSAGES.EMAIL_REQUIRED_ERROR })
      .trim()
      .email({
        message: AUTH_MESSAGES.EMAIL_INVALID_FORMAT_ERROR,
      }),

    password: z
      .string({ required_error: AUTH_MESSAGES.PASSWORD_REQUIRED_ERROR })
      .trim()
      .min(8, AUTH_MESSAGES.PASSWORD_MIN_LENGTH_ERROR),

    confirm_password: z
      .string({
        required_error: AUTH_MESSAGES.CONFIRM_PASSWORD_REQUIRED_ERROR,
      })
      .trim()
      .min(8, AUTH_MESSAGES.CONFIRM_PASSWORD_MIN_LENGTH_ERROR),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: AUTH_MESSAGES.PASSWORD_CONFIRMATION_NOT_MATCH_ERROR,
    path: ['confirm_password'],
  });