import { z } from 'zod';

const queryBoolean = z
  .union([z.boolean(), z.string()])
  .optional()
  .transform((v) => {
    if (v === undefined) return undefined;
    if (typeof v === 'boolean') return v;
    return v === 'true' || v === '1';
  });

export const PreviewFileQuerySchema = z.object({
  google_account_id: z.string().min(1).optional(),
  as_url: queryBoolean,
});

export const PreviewFileSchema = z.object({
  file_id: z.string().min(1),
});
