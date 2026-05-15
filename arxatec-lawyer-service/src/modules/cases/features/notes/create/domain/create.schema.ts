import { z } from 'zod';
import { CASES_NOTES_MESSAGES } from '../../../../../../constants';

export const CreateSchema = z.object({
  title: z.string().optional(),
  content: z.string().min(1, CASES_NOTES_MESSAGES.CONTENT_REQUIRED_ERROR),
});

export const CreateParamsSchema = z.object({
  id: z.string().uuid(CASES_NOTES_MESSAGES.CASE_ID_INVALID_FORMAT_ERROR),
});
