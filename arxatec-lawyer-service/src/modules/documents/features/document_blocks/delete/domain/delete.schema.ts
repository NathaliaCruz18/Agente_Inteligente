import { z } from 'zod';

export const DeleteDocumentBlockSchema = z.object({
  document_id: z.string().uuid(),
  block_id: z.string().uuid(),
});
