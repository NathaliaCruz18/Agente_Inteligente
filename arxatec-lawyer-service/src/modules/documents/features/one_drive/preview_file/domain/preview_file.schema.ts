import z from 'zod';

export const PreviewFileSchema = z.object({
  file_id: z.string().min(1),
});

export const PreviewFileQuerySchema = z.object({
  microsoft_account_id: z.string().min(1).optional(),
  as_url: z
    .enum(['true', 'false', '1', '0'])
    .optional()
    .transform((val) => val === 'true' || val === '1'),
});
