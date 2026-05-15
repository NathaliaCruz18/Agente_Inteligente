import { z } from 'zod';
import { KANBAN_COLUMNS_MESSAGES } from '../../../../../../constants/messages/modules';

export const DeleteSchema = z.object({
  id: z
    .string({
      required_error: KANBAN_COLUMNS_MESSAGES.COLUMN_ID_REQUIRED_ERROR,
      invalid_type_error: KANBAN_COLUMNS_MESSAGES.COLUMN_ID_INVALID_TYPE_ERROR,
    })
    .uuid(KANBAN_COLUMNS_MESSAGES.COLUMN_ID_INVALID_FORMAT_ERROR),
});
