import { z } from 'zod';
import { DOCUMENTS_FOLDERS_MESSAGES } from '../../../../../../constants';

export const GetFileUrlSchema = z.object({
  id: z.string().uuid({ message: DOCUMENTS_FOLDERS_MESSAGES.FILE_ID_INVALID_FORMAT_ERROR }),
});
