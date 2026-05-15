import { z } from 'zod';

export const GetDocumentBlocksSchema = z.object({
  document_id: z.string().uuid(),
});
