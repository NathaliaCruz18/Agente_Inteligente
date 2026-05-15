import { z } from 'zod';
import { CASE_ENTITY_MESSAGES } from '../../../../../../constants';
import { ENTITY_ROLES } from '../../../../../../types';

export const UpdateSchema = z
  .object({
    case_id: z.string().uuid(CASE_ENTITY_MESSAGES.CASE_ID_INVALID_FORMAT),
    entity_id: z.string().uuid(CASE_ENTITY_MESSAGES.CASE_ENTITY_ID_INVALID_FORMAT),

    name: z
      .string()
      .min(2, CASE_ENTITY_MESSAGES.ENTITY_NAME_MIN_LENGTH_ERROR)
      .max(255, CASE_ENTITY_MESSAGES.ENTITY_NAME_MAX_LENGTH_ERROR)
      .trim()
      .optional(),

    description: z
      .string()
      .min(1, CASE_ENTITY_MESSAGES.ENTITY_DESCRIPTION_REQUIRED_ERROR)
      .max(5000, CASE_ENTITY_MESSAGES.ENTITY_DESCRIPTION_MAX_LENGTH_ERROR)
      .trim()
      .optional(),

    alias: z
      .array(
        z
          .string()
          .min(1, CASE_ENTITY_MESSAGES.ENTITY_ALIAS_INVALID_ERROR)
          .max(255, CASE_ENTITY_MESSAGES.ENTITY_ALIAS_INVALID_ERROR)
          .trim(),
        { invalid_type_error: CASE_ENTITY_MESSAGES.ENTITY_ALIAS_INVALID_ERROR },
      )
      .max(50, CASE_ENTITY_MESSAGES.ENTITY_ALIAS_MAX_ERROR)
      .optional(),

    rol: z.enum(ENTITY_ROLES, {
      required_error: CASE_ENTITY_MESSAGES.ENTITY_ROLE_REQUIRED_ERROR,
      invalid_type_error: CASE_ENTITY_MESSAGES.ENTITY_ROLE_INVALID_ERROR,
    }).optional(),

    references: z
      .array(
        z.object({
          file_id: z.string().uuid(CASE_ENTITY_MESSAGES.REFERENCE_FILE_ID_INVALID_FORMAT),
          page: z
            .number({ invalid_type_error: CASE_ENTITY_MESSAGES.REFERENCE_PAGE_INVALID_ERROR })
            .int(CASE_ENTITY_MESSAGES.REFERENCE_PAGE_INVALID_ERROR)
            .min(1, CASE_ENTITY_MESSAGES.REFERENCE_PAGE_INVALID_ERROR)
            .max(20000, CASE_ENTITY_MESSAGES.REFERENCE_PAGE_INVALID_ERROR)
            .optional(),
        }),
        { invalid_type_error: CASE_ENTITY_MESSAGES.REFERENCES_INVALID_ERROR },
      )
      .max(200, CASE_ENTITY_MESSAGES.REFERENCES_MAX_ERROR)
      .optional(),
  })
  .superRefine((data, ctx) => {
    const has_any_field =
      data.name !== undefined ||
      data.description !== undefined ||
      data.alias !== undefined ||
      data.rol !== undefined ||
      data.references !== undefined;

    if (!has_any_field) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: CASE_ENTITY_MESSAGES.UPDATE_PAYLOAD_EMPTY_ERROR,
        path: ['name'],
      });
    }
  });
