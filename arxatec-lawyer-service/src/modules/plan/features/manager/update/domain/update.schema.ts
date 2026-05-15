import { z } from 'zod';
import { PLAN_CODE } from '../../../../../../types';
import { PLANS_MESSAGES } from '../../../../../../constants';

const StorageLimitSchema = z
  .union([z.number().int().nonnegative(), z.string().min(1)])
  .transform((v) => {
    if (typeof v === 'number') return BigInt(v);
    const normalized = v.trim();
    if (!/^\d+$/.test(normalized)) throw new Error('storage_limit debe ser un número en bytes');
    return BigInt(normalized);
  });

export const UpdateSchema = z.object({
  code: z.nativeEnum(PLAN_CODE).optional(),
  name: z.string().min(1).max(60).optional(),
  description: z.string().max(500).optional().nullable(),
  active: z.boolean().optional(),

  max_users: z.number().int().min(1).optional(),
  storage_limit: StorageLimitSchema.optional(),
  credits_limit: z.number().int().min(1).optional(),
  word_addin: z.boolean().optional(),

  provider_product_id: z.string().max(120).optional().nullable(),
});

export const UpdateParamsSchema = z.object({
  id: z.string().uuid(PLANS_MESSAGES.PLAN_ID_INVALID_FORMAT_ERROR),
});
