import { z } from 'zod';
import { KANBAN_COLUMNS_MESSAGES } from '../../../../../../constants/messages/modules';

export const UpdateSchema = z.object({
  title: z
    .string({
      invalid_type_error: KANBAN_COLUMNS_MESSAGES.TITLE_INVALID_TYPE_ERROR,
    })
    .min(2, KANBAN_COLUMNS_MESSAGES.TITLE_MIN_LENGTH_ERROR)
    .max(60, KANBAN_COLUMNS_MESSAGES.TITLE_MAX_LENGTH_ERROR)
    .optional(),

  position: z
    .number({
      invalid_type_error: KANBAN_COLUMNS_MESSAGES.POSITION_INVALID_TYPE_ERROR,
    })
    .int()
    .min(0, KANBAN_COLUMNS_MESSAGES.POSITION_MIN_VALUE_ERROR)
    .optional(),
});

export const UpdateSchemaParams = z.object({
  id: z
    .string({
      required_error: KANBAN_COLUMNS_MESSAGES.COLUMN_ID_REQUIRED_ERROR,
      invalid_type_error: KANBAN_COLUMNS_MESSAGES.COLUMN_ID_INVALID_TYPE_ERROR,
    })
    .uuid(KANBAN_COLUMNS_MESSAGES.COLUMN_ID_INVALID_FORMAT_ERROR),
});
