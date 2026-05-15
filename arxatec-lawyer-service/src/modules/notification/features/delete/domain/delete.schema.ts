import { z } from 'zod';
import { NOTIFICATION_MESSAGES } from '../../../../../constants';

export const DeleteSchema = z.object({
  id: z.string().uuid(NOTIFICATION_MESSAGES.NOTIFICATION_ID_REQUIRED),
});
