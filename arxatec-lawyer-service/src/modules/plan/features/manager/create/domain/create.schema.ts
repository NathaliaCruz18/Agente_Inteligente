import { z } from 'zod';
import { PLAN_CODE } from '../../../../../../types';

const StorageLimitSchema = z
  .union([z.number().int().nonnegative(), z.string().min(1)])
  .transform((v) => {
    if (typeof v === 'number') return BigInt(v);
    const normalized = v.trim();
    if (!/^\d+$/.test(normalized)) throw new Error('storage_limit debe ser un número en bytes');
    return BigInt(normalized);
  });

export const CreateSchema = z.object({
  code: z.nativeEnum(PLAN_CODE),
  name: z.string().min(1).max(60),
  description: z.string().max(500).optional().nullable(),
  active: z.boolean().optional(),

  max_users: z.number().int().min(1),
  storage_limit: StorageLimitSchema,
  credits_limit: z.number().int().min(1),
  word_addin: z.boolean().optional(),

  provider_product_id: z.string().max(120).optional().nullable(),
});
