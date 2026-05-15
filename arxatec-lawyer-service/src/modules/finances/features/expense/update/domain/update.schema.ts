import { z } from 'zod';
import { FINANCES_MESSAGES } from '../../../../../../constants';
import {
  FINANCE_EXPENSE_CATEGORY,
  FINANCE_PAYMENT_METHOD,
  FINANCE_STATUS,
} from '../../../../../../types';

export const UpdateParamsSchema = z.object({
  id: z.string().uuid(FINANCES_MESSAGES.EXPENSE_ID_INVALID_FORMAT_ERROR),
});

export const UpdateSchema = z.object({
  amount: z
    .number({ required_error: FINANCES_MESSAGES.AMOUNT_REQUIRED_ERROR })
    .min(0.01, FINANCES_MESSAGES.AMOUNT_MIN_ERROR)
    .optional(),
  description: z.string().optional(),
  category: z.nativeEnum(FINANCE_EXPENSE_CATEGORY).optional(),
  payment_method: z.nativeEnum(FINANCE_PAYMENT_METHOD).optional(),
  status: z.nativeEnum(FINANCE_STATUS).optional(),
  date: z.string().datetime().optional(),
  case_id: z.string().uuid(FINANCES_MESSAGES.CASE_ID_INVALID_FORMAT_ERROR).optional(),
});
