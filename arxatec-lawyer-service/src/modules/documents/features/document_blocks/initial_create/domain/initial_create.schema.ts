import { z } from 'zod';

export const InitialCreateDocumentSchema = z.object({
  name: z.string().min(1),
  module: z.string().optional(),
  folder_id: z.string().uuid().optional().nullable(),
});
