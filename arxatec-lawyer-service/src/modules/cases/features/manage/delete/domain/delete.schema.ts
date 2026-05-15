import { z } from 'zod';
import { CASES_MANAGE_MESSAGES } from '../../../../../../constants';

export const DeleteSchema = z.object({
  id: z.string().uuid(CASES_MANAGE_MESSAGES.CASE_ID_INVALID_FORMAT_ERROR),
});
