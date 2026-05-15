import { z } from 'zod';
import { KANBAN_TAGS_MESSAGES } from '../../../../../../constants';

export const DeleteSchema = z.object({
  space_id: z.string({
    required_error: KANBAN_TAGS_MESSAGES.SPACE_ID_REQUIRED_ERROR,
    invalid_type_error: KANBAN_TAGS_MESSAGES.SPACE_ID_INVALID_TYPE_ERROR,
  }),

  tag_id: z
    .string({
      required_error: KANBAN_TAGS_MESSAGES.TAG_ID_REQUIRED_ERROR,
      invalid_type_error: KANBAN_TAGS_MESSAGES.TAG_ID_INVALID_TYPE_ERROR,
    })
    .uuid(KANBAN_TAGS_MESSAGES.TAG_ID_INVALID_FORMAT_ERROR),
});
