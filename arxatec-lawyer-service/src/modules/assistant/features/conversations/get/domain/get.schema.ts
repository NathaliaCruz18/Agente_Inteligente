import { z } from 'zod';
import { ASSISTANT_MESSAGES } from '../../../../../../constants';

export const GetSchema = z.object({
  id: z
    .string({
      required_error: ASSISTANT_MESSAGES.CONVERSATION_ID_INVALID_TYPE_ERROR,
      invalid_type_error: ASSISTANT_MESSAGES.CONVERSATION_ID_INVALID_TYPE_ERROR,
    })
    .uuid(ASSISTANT_MESSAGES.CONVERSATION_ID_INVALID_FORMAT_ERROR),
});

