import { z } from 'zod';
import { KANBAN_TAGS_MESSAGES } from '../../../../../../constants';
import { TASK_TAG_COLOR } from '../../../../../../types';

const ColorSchema = z
  .nativeEnum(TASK_TAG_COLOR, {
    invalid_type_error: KANBAN_TAGS_MESSAGES.COLOR_INVALID_TYPE_ERROR,
  })
  .optional()
  .default(TASK_TAG_COLOR.gray);

export const CreateSchema = z.object({
  name: z
    .string({
      required_error: KANBAN_TAGS_MESSAGES.NAME_REQUIRED_ERROR,
      invalid_type_error: KANBAN_TAGS_MESSAGES.NAME_INVALID_TYPE_ERROR,
    })
    .min(2, KANBAN_TAGS_MESSAGES.NAME_MIN_LENGTH_ERROR)
    .max(60, KANBAN_TAGS_MESSAGES.NAME_MAX_LENGTH_ERROR)
    .trim(),
  color: ColorSchema,
});

export const CreateParamsSchema = z.object({
  space_id: z.string({
    required_error: KANBAN_TAGS_MESSAGES.SPACE_ID_REQUIRED_ERROR,
    invalid_type_error: KANBAN_TAGS_MESSAGES.SPACE_ID_INVALID_TYPE_ERROR,
  }),
});
