import { z } from 'zod';
import { KANBAN_SPACES_MESSAGES } from '../../../../../../constants';

export const CreateSchema = z.object({
  name: z
    .string({
      required_error: KANBAN_SPACES_MESSAGES.NAME_REQUIRED_ERROR,
      invalid_type_error: KANBAN_SPACES_MESSAGES.NAME_INVALID_TYPE_ERROR,
    })
    .min(2, KANBAN_SPACES_MESSAGES.NAME_MIN_LENGTH_ERROR)
    .max(100, KANBAN_SPACES_MESSAGES.NAME_MAX_LENGTH_ERROR),
  icon: z
    .string({
      required_error: KANBAN_SPACES_MESSAGES.ICON_REQUIRED_ERROR,
      invalid_type_error: KANBAN_SPACES_MESSAGES.ICON_INVALID_TYPE_ERROR,
    })
    .max(50, KANBAN_SPACES_MESSAGES.ICON_MAX_LENGTH_ERROR),
});
