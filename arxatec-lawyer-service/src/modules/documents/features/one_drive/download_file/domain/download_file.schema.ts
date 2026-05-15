import z from 'zod';

export const DownloadFileSchema = z.object({
  file_id: z.string().min(1),
});

export const DownloadFileQuerySchema = z.object({
  microsoft_account_id: z.string().min(1).optional(),
});
