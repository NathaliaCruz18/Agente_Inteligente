import { z } from 'zod';
import { CONTACTS_MESSAGES } from '../../../../../../constants';

const ColorSchema = z.union([
  z.string().max(32, CONTACTS_MESSAGES.CONTACT_TAG_COLOR_MAX_LENGTH_ERROR),
  z.null(),
]);

export const UpdateTagParamsSchema = z.object({
  tag_id: z.string().uuid(CONTACTS_MESSAGES.CONTACT_TAG_ID_INVALID_FORMAT_ERROR),
});

export const UpdateTagSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, CONTACTS_MESSAGES.CONTACT_TAG_NAME_REQUIRED_ERROR)
      .max(60, CONTACTS_MESSAGES.CONTACT_TAG_NAME_MAX_LENGTH_ERROR)
      .optional(),
    color: z.preprocess((value) => {
      if (value === '') return null;
      return value;
    }, ColorSchema.optional()),
  })
  .superRefine((value, ctx) => {
    if (value.name === undefined && value.color === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Debes enviar al menos nombre o color para actualizar',
        path: ['name'],
      });
    }
  });