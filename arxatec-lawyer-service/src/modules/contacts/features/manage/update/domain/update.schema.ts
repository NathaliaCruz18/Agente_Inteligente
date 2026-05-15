import { z } from 'zod';
import { CONTACTS_MESSAGES } from '../../../../../../constants';
import {
  CustomFieldItemSchema,
  CustomFieldsMaxCount,
  refineCustomFieldsNoDuplicateTitles,
} from '../../../custom_field/shared/domain/shared.schema';
import { ContactTagIdsUpdateFieldSchema } from '../../../tags/shared/domain/tag_ids_field.schema';

export const UpdateParamsSchema = z.object({
  id: z.string().uuid(CONTACTS_MESSAGES.CONTACT_ID_INVALID_FORMAT_ERROR),
});

export const UpdateSchema = z
  .object({
    full_name: z
      .string()
      .min(2, CONTACTS_MESSAGES.FULL_NAME_MIN_LENGTH_ERROR)
      .max(120, CONTACTS_MESSAGES.FULL_NAME_MAX_LENGTH_ERROR)
      .optional(),

    phone: z.preprocess(
      (v) => (v === '' ? null : v),
      z
        .union([
          z
            .string()
            .min(7, CONTACTS_MESSAGES.PHONE_MIN_LENGTH_ERROR)
            .max(15, CONTACTS_MESSAGES.PHONE_MAX_LENGTH_ERROR),
          z.null(),
        ])
        .optional(),
    ),

    dni: z.preprocess(
      (v) => (v === '' ? null : v),
      z.union([z.string().length(8, CONTACTS_MESSAGES.DNI_LENGTH_ERROR), z.null()]).optional(),
    ),

    email: z.preprocess(
      (v) => (v === '' ? null : v),
      z
        .union([z.string().email(CONTACTS_MESSAGES.EMAIL_INVALID_FORMAT_ERROR), z.null()])
        .optional(),
    ),

    remove_avatar: z
      .preprocess((value) => {
        if (value === 'true') return true;
        if (value === 'false') return false;
        return value;
      }, z.boolean())
      .optional(),

    custom_fields: z.array(CustomFieldItemSchema).max(CustomFieldsMaxCount).optional(),

    tag_ids: ContactTagIdsUpdateFieldSchema,
  })
  .superRefine((val, ctx) => {
    refineCustomFieldsNoDuplicateTitles(val.custom_fields, ctx, ['custom_fields']);
  });
