import { z } from 'zod';
import { CASES_EXPLORE_MESSAGES } from '../../../../../../constants';

export const TakeSchema = z.object({
  id: z
    .string({
      required_error: CASES_EXPLORE_MESSAGES.CASE_ID_INVALID_FORMAT_ERROR,
      invalid_type_error: CASES_EXPLORE_MESSAGES.CASE_ID_INVALID_FORMAT_ERROR,
    })
    .uuid(CASES_EXPLORE_MESSAGES.CASE_ID_INVALID_FORMAT_ERROR),
});

