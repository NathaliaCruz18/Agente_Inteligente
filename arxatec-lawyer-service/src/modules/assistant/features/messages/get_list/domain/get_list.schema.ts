import { z } from 'zod';
import { ASSISTANT_MESSAGES } from '../../../../../../constants';

export const GetListSchema = z.object({
  id: z.string().uuid(ASSISTANT_MESSAGES.CONVERSATION_ID_INVALID_FORMAT_ERROR),
});

export type GetListSchemaType = z.infer<typeof GetListSchema>;
