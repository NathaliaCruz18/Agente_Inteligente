import { z } from 'zod';
import { CONTACTS_MESSAGES } from '../../../../../../constants';
import { CustomFieldItemSchema } from '../../shared/domain/shared.schema';

export const CreateCustomFieldParamsSchema = z.object({
  id: z.string().uuid(CONTACTS_MESSAGES.CONTACT_ID_INVALID_FORMAT_ERROR),
});

export const CreateCustomFieldBodySchema = CustomFieldItemSchema;
