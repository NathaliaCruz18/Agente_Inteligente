import { z } from 'zod';
import { CASES_SUMMARY_MESSAGES } from '../../../../../../constants';

export const CreateSchema = z.object({
  case_id: z.string().uuid(CASES_SUMMARY_MESSAGES.CASE_ID_INVALID_FORMAT_ERROR),
});
