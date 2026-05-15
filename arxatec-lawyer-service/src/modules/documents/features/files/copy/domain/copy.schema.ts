import { z } from 'zod';
import { DOCUMENTS_FOLDERS_MESSAGES } from '../../../../../../constants';

const MAX_ITEMS_PER_REQUEST = 50;

export const CopyFilesSchema = z
  .object({
    file_ids: z
      .array(z.string().uuid({ message: DOCUMENTS_FOLDERS_MESSAGES.FILE_ID_INVALID_FORMAT_ERROR }))
      .max(MAX_ITEMS_PER_REQUEST, {
        message: DOCUMENTS_FOLDERS_MESSAGES.FILE_IDS_MAX_BATCH_ERROR,
      })
      .default([]),
    folder_ids: z
      .array(z.string().uuid({ message: DOCUMENTS_FOLDERS_MESSAGES.FOLDER_ID_INVALID_FORMAT_ERROR }))
      .max(MAX_ITEMS_PER_REQUEST, {
        message: DOCUMENTS_FOLDERS_MESSAGES.FILE_IDS_MAX_BATCH_ERROR,
      })
      .default([]),
    folder_id: z.string().uuid({ message: DOCUMENTS_FOLDERS_MESSAGES.FOLDER_ID_INVALID_FORMAT_ERROR }),
  })
  .refine((d) => d.file_ids.length + d.folder_ids.length >= 1, {
    message: DOCUMENTS_FOLDERS_MESSAGES.COPY_SELECTION_REQUIRED_ERROR,
    path: ['file_ids'],
  })
  .refine((d) => d.file_ids.length + d.folder_ids.length <= MAX_ITEMS_PER_REQUEST, {
    message: DOCUMENTS_FOLDERS_MESSAGES.COPY_SELECTION_MAX_BATCH_ERROR,
    path: ['file_ids'],
  });

export type CopyFilesRequest = z.infer<typeof CopyFilesSchema>;
