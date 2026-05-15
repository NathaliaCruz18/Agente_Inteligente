import z from 'zod';

export const ListFilesQuerySchema = z.object({
  folder_id: z.string().min(1).optional(),
  skip_token: z.string().min(1).optional(),
  microsoft_account_id: z.string().min(1).optional(),
  search: z
    .string()
    .max(500)
    .optional()
    .transform((val) => {
      if (val === undefined || val === '') return undefined;
      const t = val.trim();
      return t.length > 0 ? t : undefined;
    }),
});
