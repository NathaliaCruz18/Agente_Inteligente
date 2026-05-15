import { z } from 'zod';
import { BILLING_INTERVAL } from '../../../../../../types';
import { PLANS_MESSAGES } from '../../../../../../constants';

const MoneySchema = z
  .string()
  .trim()
  .regex(/^\d+(\.\d{1,2})?$/, { message: 'amount inválido' });

export const UpdateSchema = z
  .object({
    currency: z
      .string()
      .trim()
      .length(3)
      .transform((v) => v.toUpperCase())
      .optional(),

    amount: MoneySchema.optional(),

    interval: z.nativeEnum(BILLING_INTERVAL).optional(),

    is_intro: z.boolean().optional(),
    starts_at: z.coerce.date().optional().nullable(),
    ends_at: z.coerce.date().optional().nullable(),

    provider_price_id: z.string().max(120).optional().nullable(),
  })
  .refine(
    (v) => {
      // If one is provided, both must be provided or updated to null together if they already existed
      // But for updates, it's trickier. Let's keep it simple or check the DB.
      // Usually starts_at and ends_at are either both there or both null.
      const hasStart = v.starts_at !== undefined;
      const hasEnd = v.ends_at !== undefined;
      if (hasStart || hasEnd) {
         // If updating one, we should probably check if the result is valid
         // For simplicity here, if provided in update, both must be there if one is.
         return (hasStart && hasEnd) || (!hasStart && !hasEnd);
      }
      return true;
    },
    { message: 'starts_at y ends_at deben venir juntos si se van a actualizar' },
  )
  .refine(
    (v) => {
      if (!v.starts_at || !v.ends_at) return true;
      return v.starts_at.getTime() <= v.ends_at.getTime();
    },
    { message: 'starts_at no puede ser mayor que ends_at' },
  );

export const UpdateParamsSchema = z.object({
  id: z.string().uuid(PLANS_MESSAGES.PLAN_ID_INVALID_FORMAT_ERROR),
});
