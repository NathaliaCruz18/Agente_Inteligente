import { z } from 'zod';
import { CASE_ENTITY_MESSAGES } from '../../../../../../constants';
import { ENTITY_ROLES } from '../../../../../../types';

const ReferenceSchema = z.object({
  file_id: z.string().uuid(CASE_ENTITY_MESSAGES.REFERENCE_FILE_ID_INVALID_FORMAT),
  page: z
    .number({ invalid_type_error: CASE_ENTITY_MESSAGES.REFERENCE_PAGE_INVALID_ERROR })
    .int(CASE_ENTITY_MESSAGES.REFERENCE_PAGE_INVALID_ERROR)
    .min(1, CASE_ENTITY_MESSAGES.REFERENCE_PAGE_INVALID_ERROR)
    .max(20000, CASE_ENTITY_MESSAGES.REFERENCE_PAGE_INVALID_ERROR)
    .optional(),
});

const AssistantEntitySchema = z.object({
  name: z
    .string({ required_error: CASE_ENTITY_MESSAGES.ENTITY_NAME_REQUIRED_ERROR })
    .min(2, CASE_ENTITY_MESSAGES.ENTITY_NAME_MIN_LENGTH_ERROR)
    .max(255, CASE_ENTITY_MESSAGES.ENTITY_NAME_MAX_LENGTH_ERROR)
    .trim(),

  description: z
    .string({ required_error: CASE_ENTITY_MESSAGES.ENTITY_DESCRIPTION_REQUIRED_ERROR })
    .min(1, CASE_ENTITY_MESSAGES.ENTITY_DESCRIPTION_REQUIRED_ERROR)
    .max(5000, CASE_ENTITY_MESSAGES.ENTITY_DESCRIPTION_MAX_LENGTH_ERROR)
    .trim(),

  alias: z
    .array(z.string().min(1).max(255).trim(), {
      invalid_type_error: CASE_ENTITY_MESSAGES.ENTITY_ALIAS_INVALID_ERROR,
    })
    .max(50, CASE_ENTITY_MESSAGES.ENTITY_ALIAS_MAX_ERROR)
    .optional()
    .default([]),

  rol: z.enum(ENTITY_ROLES, {
    required_error: CASE_ENTITY_MESSAGES.ENTITY_ROLE_REQUIRED_ERROR,
    invalid_type_error: CASE_ENTITY_MESSAGES.ENTITY_ROLE_INVALID_ERROR,
  }),

  references: z
    .array(ReferenceSchema, { invalid_type_error: CASE_ENTITY_MESSAGES.REFERENCES_INVALID_ERROR })
    .max(200, CASE_ENTITY_MESSAGES.REFERENCES_MAX_ERROR)
    .optional()
    .default([]),

  reference_file_ids: z
    .array(z.string().uuid(CASE_ENTITY_MESSAGES.REFERENCE_FILE_ID_INVALID_FORMAT))
    .max(200, CASE_ENTITY_MESSAGES.REFERENCES_MAX_ERROR)
    .optional(),

  reference_pages: z
    .array(
      z
        .number({ invalid_type_error: CASE_ENTITY_MESSAGES.REFERENCE_PAGE_INVALID_ERROR })
        .int(CASE_ENTITY_MESSAGES.REFERENCE_PAGE_INVALID_ERROR)
        .min(1, CASE_ENTITY_MESSAGES.REFERENCE_PAGE_INVALID_ERROR)
        .max(20000, CASE_ENTITY_MESSAGES.REFERENCE_PAGE_INVALID_ERROR),
    )
    .max(200, CASE_ENTITY_MESSAGES.REFERENCES_MAX_ERROR)
    .optional(),
});

export const DetectSyncSchema = z.object({
  case_id: z.string().uuid(CASE_ENTITY_MESSAGES.CASE_ID_INVALID_FORMAT),

  workspace_id: z.string().uuid(CASE_ENTITY_MESSAGES.WORKSPACE_ID_INVALID_FORMAT).optional(),
  user_id: z.string().uuid(CASE_ENTITY_MESSAGES.USER_ID_INVALID_FORMAT).optional(),
  file_id: z.string().uuid(CASE_ENTITY_MESSAGES.FILE_ID_INVALID_FORMAT).optional(),

  entities: z.array(AssistantEntitySchema).max(500, CASE_ENTITY_MESSAGES.ENTITIES_MAX_ERROR).default([]),
});
