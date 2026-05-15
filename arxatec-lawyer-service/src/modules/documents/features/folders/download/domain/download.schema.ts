import { z } from 'zod';
import { DOCUMENTS_FOLDERS_MESSAGES } from '../../../../../../constants';
import { FILE_TYPE } from '../../../../../../types';

export const DownloadItemSchema = z.object({
  id: z.string().min(1, DOCUMENTS_FOLDERS_MESSAGES.FOLDER_DOWNLOAD_ITEM_ID_REQUIRED_ERROR),
  type: z.enum(Object.values(FILE_TYPE) as [string, ...string[]], {
    errorMap: () => ({
      message: DOCUMENTS_FOLDERS_MESSAGES.FOLDER_DOWNLOAD_ITEM_TYPE_INVALID_ERROR,
    }),
  }),
});

export const DownloadSchema = z.object({
  items: z
    .array(DownloadItemSchema)
    .min(1, DOCUMENTS_FOLDERS_MESSAGES.FOLDER_DOWNLOAD_MIN_ITEMS_ERROR)
    .max(100, DOCUMENTS_FOLDERS_MESSAGES.FOLDER_DOWNLOAD_MAX_ITEMS_ERROR),
});
