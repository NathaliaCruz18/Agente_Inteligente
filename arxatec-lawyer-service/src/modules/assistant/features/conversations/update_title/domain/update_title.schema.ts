import { z } from 'zod';
import { ASSISTANT_MESSAGES } from '../../../../../../constants';

export const UpdateTitleParamsSchema = z.object({
  id: z
    .string({
      required_error: ASSISTANT_MESSAGES.CONVERSATION_ID_INVALID_TYPE_ERROR,
      invalid_type_error: ASSISTANT_MESSAGES.CONVERSATION_ID_INVALID_TYPE_ERROR,
    })
    .uuid(ASSISTANT_MESSAGES.CONVERSATION_ID_INVALID_FORMAT_ERROR),
});

export const UpdateTitleQuerySchema = z.object({
  query: z
    .string()
    .trim()
    .min(1, 'El query no puede estar vacío')
    .max(500, 'El query no puede tener más de 500 caracteres')
    .optional(),
});

