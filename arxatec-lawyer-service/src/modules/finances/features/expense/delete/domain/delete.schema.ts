import { z } from 'zod';
import { FINANCES_MESSAGES } from '../../../../../../constants';

export const DeleteSchema = z.object({
  id: z.string().uuid(FINANCES_MESSAGES.EXPENSE_ID_INVALID_FORMAT_ERROR),
});
