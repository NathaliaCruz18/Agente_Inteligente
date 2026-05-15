import z from 'zod';

export const GetFileSchema = z.object({
  file_id: z.string().min(1),
});

export const GetFileQuerySchema = z.object({
  microsoft_account_id: z.string().min(1).optional(),
});
