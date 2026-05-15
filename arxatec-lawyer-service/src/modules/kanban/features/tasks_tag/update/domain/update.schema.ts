import { z } from 'zod';
import { KANBAN_TAGS_MESSAGES } from '../../../../../../constants';
import { TASK_TAG_COLOR } from '../../../../../../types';

const ColorSchema = z.nativeEnum(TASK_TAG_COLOR, {
  invalid_type_error: KANBAN_TAGS_MESSAGES.COLOR_INVALID_TYPE_ERROR,
});

export const UpdateSchema = z.object({
  name: z
    .string({ invalid_type_error: KANBAN_TAGS_MESSAGES.NAME_INVALID_TYPE_ERROR })
    .min(2, KANBAN_TAGS_MESSAGES.NAME_MIN_LENGTH_ERROR)
    .max(60, KANBAN_TAGS_MESSAGES.NAME_MAX_LENGTH_ERROR)
    .trim()
    .optional(),

  color: ColorSchema.optional(),
});

export const UpdateParamsSchema = z.object({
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
