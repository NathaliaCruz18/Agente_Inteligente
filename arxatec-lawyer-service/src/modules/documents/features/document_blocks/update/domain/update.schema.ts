import { z } from 'zod';
import { JsonValueSchema } from '../../../../../../types/';

export const UpdateDocumentBlockSchema = z.object({
  document_id: z.string().uuid(),
  block_id: z.string().uuid(),
  block: z.object({
    type: z.string().optional(),
    content: JsonValueSchema.optional(),
    attributes: z.record(JsonValueSchema).optional(),
  }),
});
