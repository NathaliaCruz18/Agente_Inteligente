import { z } from 'zod';
import { NOTIFICATION_MESSAGES } from '../../../../../constants';
import { NOTIFICATION_TYPE } from '../../../../../types';

export const CreateSchema = z.object({
  title: z
    .string()
    .min(1, NOTIFICATION_MESSAGES.NOTIFICATION_TITLE_REQUIRED)
    .max(255, NOTIFICATION_MESSAGES.NOTIFICATION_TITLE_MAX_LENGTH),
  description: z
    .string()
    .min(1, NOTIFICATION_MESSAGES.NOTIFICATION_DESCRIPTION_REQUIRED)
    .max(1000, NOTIFICATION_MESSAGES.NOTIFICATION_DESCRIPTION_MAX_LENGTH),
  type: z.nativeEnum(NOTIFICATION_TYPE, {
    errorMap: () => ({ message: NOTIFICATION_MESSAGES.NOTIFICATION_TYPE_INVALID }),
  }),
  receiverId: z.string().uuid(NOTIFICATION_MESSAGES.NOTIFICATION_RECEIVER_ID_INVALID),
  senderId: z.string().uuid(NOTIFICATION_MESSAGES.NOTIFICATION_SENDER_ID_INVALID).optional(),
  url: z.string().url(NOTIFICATION_MESSAGES.NOTIFICATION_URL_INVALID).optional(),
});
