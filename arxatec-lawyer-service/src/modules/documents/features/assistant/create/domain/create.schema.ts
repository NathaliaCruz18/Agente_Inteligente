import { z } from 'zod';
import { ASSISTANT_MESSAGES } from '../../../../../../constants';

export const CreateSchema = z.object({
  file_id: z.string().uuid(),
  question: z.string().min(1).max(10000, ASSISTANT_MESSAGES.CONTENT_MAX_LENGTH_ERROR),
});

export type CreateSchemaType = z.infer<typeof CreateSchema>;
