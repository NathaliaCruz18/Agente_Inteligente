import { z } from 'zod';
import { FINANCE_PAYMENT_METHOD, FINANCE_STATUS, FINANCE_TYPE } from '../../../../../../types';

export const GetStatsSchema = z.object({
  case_id: z.string().uuid().optional(),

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
