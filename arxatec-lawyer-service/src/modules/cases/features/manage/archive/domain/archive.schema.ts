import { z } from 'zod';
import { CASES_MANAGE_MESSAGES } from '../../../../../../constants';

export const ArchiveSchema = z.object({
  id: z
    .string({
      required_error: CASES_MANAGE_MESSAGES.CASE_ID_REQUIRED_ERROR,
      invalid_type_error: CASES_MANAGE_MESSAGES.CASE_ID_INVALID_TYPE_ERROR,
    })
    .uuid(CASES_MANAGE_MESSAGES.CASE_ID_INVALID_FORMAT_ERROR),
});