import { z } from 'zod';
import { DOCUMENTS_FOLDERS_MESSAGES } from '../../../../../../constants';

export const MoveSchema = z.object({
  file_id: z.string().uuid({ message: DOCUMENTS_FOLDERS_MESSAGES.FILE_ID_INVALID_FORMAT_ERROR }),
  target_folder_id: z
    .string()
    .uuid({ message: DOCUMENTS_FOLDERS_MESSAGES.FOLDER_ID_INVALID_FORMAT_ERROR })
    .optional(),
});
