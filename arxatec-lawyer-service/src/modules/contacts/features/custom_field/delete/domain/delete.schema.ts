import { z } from 'zod';
import { CONTACTS_MESSAGES } from '../../../../../../constants';

export const DeleteCustomFieldParamsSchema = z.object({
  id: z.string().uuid(CONTACTS_MESSAGES.CONTACT_ID_INVALID_FORMAT_ERROR),
  field_id: z.string().uuid(CONTACTS_MESSAGES.CUSTOM_FIELD_ID_INVALID_FORMAT_ERROR),
});
