import { z } from 'zod';
import { DOCUMENTS_FOLDERS_MESSAGES } from '../../../../../../constants';
import { MODULES_FILES } from '../../../../../../types';

export const UploadSchema = z.object({
  id: z
    .string()
    .uuid({ message: DOCUMENTS_FOLDERS_MESSAGES.FOLDER_ID_INVALID_FORMAT_ERROR })
    .optional(),
  module: z
    .enum(Object.values(MODULES_FILES) as [string, ...string[]])
    .optional()
    .default(MODULES_FILES.UNIT),
  isReplacement: z.preprocess((val) => val === 'true' || val === true, z.boolean()).optional(),
  fileId: z.string().uuid().optional(),
});
