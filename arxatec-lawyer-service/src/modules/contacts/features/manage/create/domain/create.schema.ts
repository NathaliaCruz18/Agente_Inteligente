import { z } from 'zod';
import { CONTACTS_MESSAGES } from '../../../../../../constants';
import {
  CustomFieldItemSchema,
  CustomFieldsMaxCount,
  refineCustomFieldsNoDuplicateTitles,
} from '../../../custom_field/shared/domain/shared.schema';
import { ContactTagIdsOptionalFieldSchema } from '../../../tags/shared/domain/tag_ids_field.schema';

export const CreateSchema = z
  .object({
    full_name: z
      .string()
      .min(2, CONTACTS_MESSAGES.FULL_NAME_MIN_LENGTH_ERROR)
      .max(120, CONTACTS_MESSAGES.FULL_NAME_MAX_LENGTH_ERROR),
    phone: z.preprocess(
      (v) => (v === '' || v === null || v === undefined ? undefined : v),
      z
        .string()
        .min(7, CONTACTS_MESSAGES.PHONE_MIN_LENGTH_ERROR)
        .max(15, CONTACTS_MESSAGES.PHONE_MAX_LENGTH_ERROR)
        .optional(),
    ),
    dni: z.preprocess(
      (v) => (v === '' || v === null || v === undefined ? undefined : v),
      z.string().length(8, CONTACTS_MESSAGES.DNI_LENGTH_ERROR).optional(),
    ),
    email: z.preprocess(
      (v) => (v === '' || v === null || v === undefined ? undefined : v),
      z.string().email(CONTACTS_MESSAGES.EMAIL_INVALID_FORMAT_ERROR).optional(),
    ),

    custom_fields: z.array(CustomFieldItemSchema).max(CustomFieldsMaxCount).optional(),

    tag_ids: ContactTagIdsOptionalFieldSchema,
  })
  .superRefine((val, ctx) => {
    refineCustomFieldsNoDuplicateTitles(val.custom_fields, ctx, ['custom_fields']);
  });
