import { z } from 'zod';
import { JsonValueSchema } from '../../../../../../types/documents';

export const CreateDocumentBlockSchema = z.object({
  document_id: z.string().uuid(),
  schema: JsonValueSchema,
});
