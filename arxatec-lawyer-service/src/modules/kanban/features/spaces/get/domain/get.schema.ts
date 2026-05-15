import { z } from 'zod';
import { KANBAN_SPACES_MESSAGES } from '../../../../../../constants';

export const GetSchema = z.object({
  id: z.string({
    required_error: KANBAN_SPACES_MESSAGES.SPACE_ID_REQUIRED_ERROR,
    invalid_type_error: KANBAN_SPACES_MESSAGES.SPACE_ID_INVALID_TYPE_ERROR,
  }),
});
