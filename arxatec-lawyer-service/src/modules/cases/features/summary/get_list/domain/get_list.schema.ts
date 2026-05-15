import { z } from 'zod';
import { CASES_SHARED_MESSAGES } from '../../../../../../constants';

export const GetListSchema = z.object({
  case_id: z.string().min(1, CASES_SHARED_MESSAGES.CASE_ID_REQUIRED_ERROR),
});
