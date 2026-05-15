import { z } from 'zod';
import { CONTACTS_MESSAGES } from '../../../../../../constants';

export const DeleteTagParamsSchema = z.object({
  tag_id: z.string().uuid(CONTACTS_MESSAGES.CONTACT_TAG_ID_INVALID_FORMAT_ERROR),
});
