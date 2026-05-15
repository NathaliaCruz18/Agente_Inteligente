import { z } from 'zod';
import { CONTACTS_MESSAGES } from '../../../../../../constants';

const ColorSchema = z.preprocess(
  (value) => {
    if (value === '' || value === null) {
      return null;
    }

    return value;
  },
  z
    .string()
    .trim()
    .max(32, CONTACTS_MESSAGES.CONTACT_TAG_COLOR_MAX_LENGTH_ERROR)
    .nullable()
    .optional(),
);

export const CreateTagSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, CONTACTS_MESSAGES.CONTACT_TAG_NAME_REQUIRED_ERROR)
    .max(60, CONTACTS_MESSAGES.CONTACT_TAG_NAME_MAX_LENGTH_ERROR),
  color: ColorSchema,
});