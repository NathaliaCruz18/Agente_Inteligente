import { z } from 'zod';
import { FINANCES_MESSAGES } from '../../../../../../constants';

export const DeleteExpenseFileSchema = z.object({
  expense_id: z.string({ required_error: FINANCES_MESSAGES.EXPENSE_ID_REQUIRED_ERROR })
    .uuid({ message: FINANCES_MESSAGES.EXPENSE_ID_INVALID_FORMAT_ERROR }),
  file_id: z.string({ required_error: FINANCES_MESSAGES.EXPENSE_FILE_ID_REQUIRED_ERROR })
    .uuid({ message: FINANCES_MESSAGES.EXPENSE_FILE_ID_INVALID_FORMAT_ERROR }),
});

export type DeleteExpenseFileRequest = z.infer<typeof DeleteExpenseFileSchema>;
