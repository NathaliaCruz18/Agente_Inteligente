import { z } from 'zod';
import { FINANCES_MESSAGES } from '../../../../../../constants';

export const DeleteIncomeFileSchema = z.object({
  income_id: z.string({ required_error: FINANCES_MESSAGES.INCOME_ID_REQUIRED_ERROR })
    .uuid({ message: FINANCES_MESSAGES.INCOME_ID_INVALID_FORMAT_ERROR }),
  file_id: z.string({ required_error: FINANCES_MESSAGES.INCOME_FILE_ID_REQUIRED_ERROR })
    .uuid({ message: FINANCES_MESSAGES.INCOME_FILE_ID_INVALID_FORMAT_ERROR }),
});

export type DeleteIncomeFileRequest = z.infer<typeof DeleteIncomeFileSchema>;
