import { z } from 'zod';

export const CreateTaskMessageSchema = z
  .object({
    content: z.string().optional(),
    file_ids: z.array(z.string().uuid()).optional(),
  })
  .refine((data) => data.content?.trim().length || (data.file_ids && data.file_ids.length > 0), {
    message: 'El mensaje o al menos un archivo son requeridos',
    path: ['content'],
  });
