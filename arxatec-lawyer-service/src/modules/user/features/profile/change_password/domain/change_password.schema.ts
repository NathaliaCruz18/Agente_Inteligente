import { z } from 'zod';
import { USER_MESSAGES } from '../../../../../../constants';

export const ChangePasswordSchema = z
  .object({
    current_password: z
      .string({ required_error: USER_MESSAGES.CURRENT_PASSWORD_REQUIRED_ERROR })
      .min(1, USER_MESSAGES.CURRENT_PASSWORD_REQUIRED_ERROR),
    new_password: z
      .string({ required_error: USER_MESSAGES.PASSWORD_REQUIRED_ERROR })
      .min(8, USER_MESSAGES.PASSWORD_MIN_LENGTH_ERROR),
    confirm_new_password: z
      .string({ required_error: USER_MESSAGES.CONFIRM_PASSWORD_REQUIRED_ERROR })
      .min(8, USER_MESSAGES.CONFIRM_PASSWORD_MIN_LENGTH_ERROR),
  })
  .superRefine((data, ctx) => {
    if (data.new_password !== data.confirm_new_password) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['confirm_new_password'],
        message: USER_MESSAGES.PASSWORD_CONFIRMATION_NOT_MATCH_ERROR,
      });
    }

    if (data.current_password === data.new_password) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['new_password'],
        message: USER_MESSAGES.NEW_PASSWORD_SAME_AS_CURRENT_ERROR,
      });
    }
  });
