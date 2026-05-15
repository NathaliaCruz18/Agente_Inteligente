import { z } from 'zod';
import { ASSISTANT_MESSAGES } from '../../../../../../constants/messages/modules/assistant';

export const UpdateParamsSchema = z.object({
  id: z
    .string({ invalid_type_error: ASSISTANT_MESSAGES.CONVERSATION_ID_INVALID_TYPE_ERROR })
    .uuid(ASSISTANT_MESSAGES.CONVERSATION_ID_INVALID_FORMAT_ERROR),
});

export const UpdateSchema = z.object({
  title: z
    .string({
      invalid_type_error: ASSISTANT_MESSAGES.TITLE_INVALID_TYPE_ERROR,
    })
    .max(200, ASSISTANT_MESSAGES.TITLE_MAX_LENGTH_ERROR)
    .optional(),
});

