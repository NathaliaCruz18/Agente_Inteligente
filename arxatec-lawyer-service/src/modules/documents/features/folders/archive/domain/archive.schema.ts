import { z } from 'zod';
import { DOCUMENTS_FOLDERS_MESSAGES } from '../../../../../../constants';

export const ArchiveSchema = z.object({
  id: z.string().uuid(DOCUMENTS_FOLDERS_MESSAGES.FOLDER_ID_INVALID_FORMAT_ERROR),
});
