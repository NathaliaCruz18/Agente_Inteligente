import { z } from 'zod';
import { CONTACTS_MESSAGES } from '../../../../../../constants';
import { CustomFieldItemSchema } from '../../shared/domain/shared.schema';

export const UpdateCustomFieldParamsSchema = z.object({
  id: z.string().uuid(CONTACTS_MESSAGES.CONTACT_ID_INVALID_FORMAT_ERROR),
  field_id: z.string().uuid(CONTACTS_MESSAGES.CUSTOM_FIELD_ID_INVALID_FORMAT_ERROR),
});

export const UpdateCustomFieldBodySchema = CustomFieldItemSchema;
