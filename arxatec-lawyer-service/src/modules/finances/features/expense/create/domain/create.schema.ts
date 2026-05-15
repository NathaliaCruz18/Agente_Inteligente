import { z } from 'zod';
import { FINANCES_MESSAGES } from '../../../../../../constants';
import {
  FINANCE_EXPENSE_CATEGORY,
  FINANCE_STATUS,
  FINANCE_PAYMENT_METHOD,
} from '../../../../../../types/finance';

export const CreateSchema = z.object({
  amount: z
    .number({ required_error: FINANCES_MESSAGES.AMOUNT_REQUIRED_ERROR })
    .min(0.01, FINANCES_MESSAGES.AMOUNT_MIN_ERROR),
  description: z.string().optional(),
  category: z.enum(Object.values(FINANCE_EXPENSE_CATEGORY) as [string, ...string[]], {
    required_error: FINANCES_MESSAGES.CATEGORY_REQUIRED_ERROR,
  }),
  payment_method: z.enum(Object.values(FINANCE_PAYMENT_METHOD) as [string, ...string[]]).optional(),
  date: z.string().datetime().optional(),
  status: z.enum(Object.values(FINANCE_STATUS) as [string, ...string[]]).optional(),
  case_id: z.string().uuid(FINANCES_MESSAGES.CASE_ID_INVALID_FORMAT_ERROR).optional(),
});
