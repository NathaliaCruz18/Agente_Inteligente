import { z } from 'zod';
import { CALENDAR_MESSAGES } from '../../../../../constants';

export const DeleteSchema = z.object({
  id: z.string().uuid(CALENDAR_MESSAGES.EVENT_ID_INVALID_FORMAT_ERROR),
});
