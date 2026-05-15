import { z } from 'zod';
import { CASES_SUMMARY_MESSAGES } from '../../../../../../constants';

export const GetSchema = z.object({
  case_id: z.string().uuid(CASES_SUMMARY_MESSAGES.CASE_ID_INVALID_FORMAT_ERROR),
  id: z.string().uuid(CASES_SUMMARY_MESSAGES.SUMMARY_ID_INVALID_FORMAT_ERROR),
});
