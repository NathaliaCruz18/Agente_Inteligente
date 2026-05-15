import { z } from 'zod';
import { CONTACTS_MESSAGES } from '../../../../../../constants';

export const GetSchema = z.object({
  id: z.string().uuid(CONTACTS_MESSAGES.CONTACT_ID_INVALID_FORMAT_ERROR),
});
