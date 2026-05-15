import { z } from 'zod';
import { CASES_NOTES_MESSAGES } from '../../../../../../constants';

export const DeleteSchema = z.object({
  id: z.string().uuid(CASES_NOTES_MESSAGES.NOTE_ID_INVALID_FORMAT_ERROR),
});
