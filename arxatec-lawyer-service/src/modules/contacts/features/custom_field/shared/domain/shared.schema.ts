import { z } from 'zod';
import { CONTACTS_MESSAGES } from '../../../../../../constants';

export const CustomFieldItemSchema = z.object({
  type: z.enum(['text', 'number', 'date', 'checkbox']).default('text'),
  title: z
    .string()
    .min(1, CONTACTS_MESSAGES.CUSTOM_FIELD_TITLE_REQUIRED_ERROR)
    .max(60, CONTACTS_MESSAGES.CUSTOM_FIELD_TITLE_MAX_LENGTH_ERROR),
  description: z
    .string()
    .max(160, CONTACTS_MESSAGES.CUSTOM_FIELD_DESCRIPTION_MAX_LENGTH_ERROR)
    .optional(),
  value: z.preprocess(
    (val) => (val === '' ? undefined : val),
    z
      .string()
      .max(500, CONTACTS_MESSAGES.CUSTOM_FIELD_VALUE_MAX_LENGTH_ERROR)
      .nullable()
      .optional(),
  ),
});

export type CustomFieldItemInput = z.infer<typeof CustomFieldItemSchema>;

export const CustomFieldsMaxCount = 50;

/** Uso en superRefine de schemas que incluyen `custom_fields`. */
export function refineCustomFieldsNoDuplicateTitles(
  custom_fields: CustomFieldItemInput[] | undefined,
  ctx: z.RefinementCtx,
  pathPrefix: (string | number)[],
) {
  if (!custom_fields?.length) return;

  const seen = new Set<string>();
  for (const cf of custom_fields) {
    const key = cf.title.trim().toLowerCase();
    if (seen.has(key)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: CONTACTS_MESSAGES.CUSTOM_FIELD_DUPLICATE_TITLE_ERROR,
        path: pathPrefix,
      });
      return;
    }
    seen.add(key);
  }
}
