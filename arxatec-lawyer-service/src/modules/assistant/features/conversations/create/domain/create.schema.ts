import { z } from 'zod';
import { ASSISTANT_MESSAGES } from '../../../../../../constants/messages/modules/assistant';

export const CreateSchema = z.object({
  title: z
    .string({
      invalid_type_error: ASSISTANT_MESSAGES.TITLE_INVALID_TYPE_ERROR,
    })
    .max(200, ASSISTANT_MESSAGES.TITLE_MAX_LENGTH_ERROR)
    .optional(),
});

