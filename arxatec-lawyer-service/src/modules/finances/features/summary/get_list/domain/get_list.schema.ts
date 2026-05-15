import { z } from 'zod';
import { SHARED_MESSAGES } from '../../../../../../constants';
import { FINANCE_STATUS, FINANCE_PAYMENT_METHOD, FINANCE_TYPE } from '../../../../../../types';

export const GetListSchema = z.object({
  page: z.string().regex(/^\d+$/, SHARED_MESSAGES.PAGE_INVALID_TYPE_ERROR).optional(),
  limit: z.string().regex(/^\d+$/, SHARED_MESSAGES.LIMIT_INVALID_TYPE_ERROR).optional(),
  case_id: z.string().uuid().optional(),
  all: z.string().optional().default('false'),

  type: z.nativeEnum(FINANCE_TYPE).optional(),

  search: z.string().optional(),

  category: z.string().optional(),

  status: z.nativeEnum(FINANCE_STATUS).optional(),

  payment_method: z.nativeEnum(FINANCE_PAYMENT_METHOD).optional(),

  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?)?$/)
    .optional(),

  date_from: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?)?$/)
    .optional(),
  date_to: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?)?$/)
    .optional(),
});
