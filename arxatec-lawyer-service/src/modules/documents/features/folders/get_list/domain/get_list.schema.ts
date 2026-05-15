import { z } from 'zod';
import { DOCUMENTS_FOLDERS_MESSAGES } from '../../../../../../constants';
import { FILE_TYPE, MODULES_FILES } from '../../../../../../types/documents';

export const GetListSchema = z.object({
  folder_id: z
    .string()
    .uuid({
      message: DOCUMENTS_FOLDERS_MESSAGES.FOLDER_ID_INVALID_FORMAT_ERROR,
    })
    .optional()
    .nullable(),
  search: z.string().optional(),
  type: z.enum(Object.values(FILE_TYPE) as [string, ...string[]]).optional(),
  mime_type: z.array(z.string()).optional(),
  module: z
    .enum(Object.values(MODULES_FILES) as [string, ...string[]])
    .optional()
    .default(MODULES_FILES.UNIT),
});
