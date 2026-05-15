import { z } from 'zod';
import { ASSISTANT_MESSAGES } from '../../../../../../constants/messages/modules/assistant';

export const DeleteSchema = z.object({
  id: z.string().uuid(ASSISTANT_MESSAGES.CONVERSATION_ID_INVALID_FORMAT_ERROR),
});

