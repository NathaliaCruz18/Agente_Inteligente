import { z } from 'zod';
import { DOCUMENTS_FOLDERS_MESSAGES } from '../../../../../../constants';
import { MODULES_FILES } from '../../../../../../types/documents';

export const CreateSchema = z.object({
  name: z
    .string({
      required_error: DOCUMENTS_FOLDERS_MESSAGES.FOLDER_NAME_REQUIRED_ERROR,
      invalid_type_error: DOCUMENTS_FOLDERS_MESSAGES.FOLDER_NAME_INVALID_TYPE_ERROR,
    })
    .min(1, DOCUMENTS_FOLDERS_MESSAGES.FOLDER_NAME_MIN_LENGTH_ERROR)
    .max(255, DOCUMENTS_FOLDERS_MESSAGES.FOLDER_NAME_MAX_LENGTH_ERROR),

  parent_id: z
    .union([z.string().uuid(DOCUMENTS_FOLDERS_MESSAGES.PARENT_ID_INVALID_FORMAT_ERROR), z.null()])
    .optional(),

  case_id: z
    .string()
    .uuid(DOCUMENTS_FOLDERS_MESSAGES.CASE_ID_INVALID_FORMAT_ERROR)
    .optional(),

  module: z
    .enum(Object.values(MODULES_FILES) as [string, ...string[]])
    .optional()
    .default(MODULES_FILES.UNIT),
});
