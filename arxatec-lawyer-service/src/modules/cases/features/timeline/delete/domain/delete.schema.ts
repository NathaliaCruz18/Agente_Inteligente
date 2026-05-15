import { z } from 'zod';
import { CASE_TIMELINE_MESSAGES } from '../../../../../../constants';

export const DeleteSchema = z.object({
  case_id: z.string().uuid(CASE_TIMELINE_MESSAGES.CASE_ID_INVALID_FORMAT),
  case_timeline_id: z.string().uuid(CASE_TIMELINE_MESSAGES.TIMELINE_ID_INVALID_FORMAT),
});
