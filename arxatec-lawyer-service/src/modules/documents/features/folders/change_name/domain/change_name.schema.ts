import { z } from 'zod';
import { DOCUMENTS_FOLDERS_MESSAGES } from '../../../../../../constants';

export const ChangeNameSchema = z.object({
  id: z.string().uuid({ message: DOCUMENTS_FOLDERS_MESSAGES.FOLDER_ID_INVALID_FORMAT_ERROR }),
  name: z
    .string()
    .min(1, { message: DOCUMENTS_FOLDERS_MESSAGES.FOLDER_NAME_REQUIRED_ERROR })
    .max(255, { message: DOCUMENTS_FOLDERS_MESSAGES.FOLDER_NAME_MAX_LENGTH_ERROR }),
});
