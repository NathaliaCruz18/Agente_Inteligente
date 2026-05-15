import { z } from 'zod';
import { CONTACTS_MESSAGES } from '../../../../../../constants';

/**
 * Acepta varias etiquetas por contacto.
 * Entrada típica: array de UUIDs.
 * Con multipart puede llegar un UUID suelto o JSON en string (`["...","..."]`).
 */
export function parseContactTagIdsInput(value: unknown): unknown {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  if (Array.isArray(value)) {
    return [...new Set(value)];
  }

  if (typeof value === 'string') {
    const trimmedValue = value.trim();

    if (!trimmedValue) {
      return undefined;
    }

    if (trimmedValue.startsWith('[')) {
      try {
        const parsed: unknown = JSON.parse(trimmedValue);

        if (Array.isArray(parsed)) {
          return [...new Set(parsed)];
        }

        return parsed;
      } catch {
        return trimmedValue;
      }
    }

    return [trimmedValue];
  }

  return value;
}

const tagIdsArraySchema = z
  .array(z.string().uuid(CONTACTS_MESSAGES.CONTACT_TAG_ID_INVALID_FORMAT_ERROR))
  .max(50);

export const ContactTagIdsOptionalFieldSchema = z.preprocess(
  parseContactTagIdsInput,
  tagIdsArraySchema.optional(),
);

export const ContactTagIdsUpdateFieldSchema = z.preprocess(
  parseContactTagIdsInput,
  tagIdsArraySchema.optional(),
);