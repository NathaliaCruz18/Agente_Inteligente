import { z } from 'zod';
import { BILLING_INTERVAL } from '../../../../../../types';

const MoneySchema = z
  .string()
  .trim()
  .regex(/^\d+(\.\d{1,2})?$/, { message: 'amount inválido' });

export const CreateSchema = z
  .object({
    plan_id: z.string().uuid(),

    currency: z
      .string()
      .trim()
      .length(3)
      .transform((v) => v.toUpperCase()),

    amount: MoneySchema,

    interval: z.nativeEnum(BILLING_INTERVAL).optional().default(BILLING_INTERVAL.MONTH),

    is_intro: z.boolean().optional().default(false),
    starts_at: z.coerce.date().optional().nullable(),
    ends_at: z.coerce.date().optional().nullable(),

    provider_price_id: z.string().max(120).optional().nullable(),
  })
  .refine(
    (v) => {
      const hasStart = !!v.starts_at;
      const hasEnd = !!v.ends_at;
      return (hasStart && hasEnd) || (!hasStart && !hasEnd);
    },
    { message: 'starts_at y ends_at deben venir juntos' },
  )
  .refine(
    (v) => {
      if (!v.starts_at || !v.ends_at) return true;
      return v.starts_at.getTime() <= v.ends_at.getTime();
    },
    { message: 'starts_at no puede ser mayor que ends_at' },
  );
