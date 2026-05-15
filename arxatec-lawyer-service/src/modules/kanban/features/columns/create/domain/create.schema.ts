import { z } from 'zod';
import { KANBAN_COLUMNS_MESSAGES } from '../../../../../../constants';

export const CreateSchema = z.object({
  title: z
    .string({
      required_error: KANBAN_COLUMNS_MESSAGES.TITLE_REQUIRED_ERROR,
      invalid_type_error: KANBAN_COLUMNS_MESSAGES.TITLE_INVALID_TYPE_ERROR,
    })
    .min(2, KANBAN_COLUMNS_MESSAGES.TITLE_MIN_LENGTH_ERROR)
    .max(60, KANBAN_COLUMNS_MESSAGES.TITLE_MAX_LENGTH_ERROR),
});

export const CreateParametersSchema = z.object({
  id: z.string({
    required_error: KANBAN_COLUMNS_MESSAGES.SPACE_ID_REQUIRED_ERROR,
    invalid_type_error: KANBAN_COLUMNS_MESSAGES.SPACE_ID_INVALID_TYPE_ERROR,
  }),
});
