import { z } from 'zod';
import { FINANCES_MESSAGES } from '../../../../../../constants';

export const UploadExpenseFileSchema = z.object({
  expense_id: z.string({ required_error: FINANCES_MESSAGES.EXPENSE_ID_REQUIRED_ERROR })
    .uuid({ message: FINANCES_MESSAGES.EXPENSE_ID_INVALID_FORMAT_ERROR }),
});

export type UploadExpenseFileRequest = z.infer<typeof UploadExpenseFileSchema>;
