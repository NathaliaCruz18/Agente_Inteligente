import { z } from 'zod';
import { DOCUMENTS_FOLDERS_MESSAGES } from '../../../../../../constants';

export const GetSchema = z.object({
    document_id: z
        .string()
        .uuid({ message: DOCUMENTS_FOLDERS_MESSAGES.DOCUMENT_ID_INVALID_FORMAT_ERROR }),
});

export type GetSchemaType = z.infer<typeof GetSchema>;