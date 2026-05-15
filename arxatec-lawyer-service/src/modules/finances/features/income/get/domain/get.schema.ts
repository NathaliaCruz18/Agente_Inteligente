import { z } from 'zod';
import { FINANCES_MESSAGES } from '../../../../../../constants';

export const GetSchema = z.object({
  id: z
    .string({ required_error: FINANCES_MESSAGES.INCOME_ID_REQUIRED_ERROR })
    .uuid(FINANCES_MESSAGES.INCOME_ID_INVALID_FORMAT_ERROR),
});
