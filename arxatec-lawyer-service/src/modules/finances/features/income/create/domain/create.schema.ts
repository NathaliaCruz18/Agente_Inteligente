import { z } from 'zod';
import { FINANCES_MESSAGES } from '../../../../../../constants';
import {
  FINANCE_INCOME_CATEGORY,
  FINANCE_PAYMENT_METHOD,
  FINANCE_STATUS,
} from '../../../../../../types';

export const CreateSchema = z.object({
  amount: z
    .number({ required_error: FINANCES_MESSAGES.AMOUNT_REQUIRED_ERROR })
    .min(0.01, FINANCES_MESSAGES.AMOUNT_MIN_ERROR),
  description: z.string().optional(),
  category: z.nativeEnum(FINANCE_INCOME_CATEGORY, {
    required_error: FINANCES_MESSAGES.CATEGORY_REQUIRED_ERROR,
  }),
  payment_method: z.nativeEnum(FINANCE_PAYMENT_METHOD).optional(),
  date: z.string().datetime().optional(),
  status: z.nativeEnum(FINANCE_STATUS).optional(),
  case_id: z.string().uuid(FINANCES_MESSAGES.CASE_ID_INVALID_FORMAT_ERROR).optional(),
});
