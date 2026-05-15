import { z } from 'zod';
import { SHARED_MESSAGES, DOCUMENTS_FOLDERS_MESSAGES } from '../../../../../../constants';

export const GetListSchema = z.object({
    page: z.coerce
        .number()
        .int({ message: SHARED_MESSAGES.PAGE_INVALID_TYPE_ERROR })
        .positive({ message: SHARED_MESSAGES.PAGE_INVALID_VALUE_ERROR })
        .optional(),

    limit: z.coerce
        .number()
        .int({ message: SHARED_MESSAGES.LIMIT_INVALID_TYPE_ERROR })
        .positive({ message: SHARED_MESSAGES.LIMIT_INVALID_VALUE_ERROR })
        .max(100, { message: SHARED_MESSAGES.LIMIT_MAX_VALUE_ERROR })
        .optional(),

    document_id: z
        .string()
        .uuid({ message: DOCUMENTS_FOLDERS_MESSAGES.DOCUMENT_ID_INVALID_FORMAT_ERROR })
        .optional(),

    user_id: z
        .string()
        .uuid({ message: DOCUMENTS_FOLDERS_MESSAGES.USER_ID_INVALID_FORMAT_ERROR })
        .optional(),

    jurisdiction: z.string().trim().optional(),
    legal_area: z.string().trim().optional(),
    subarea: z.string().trim().optional(),
    source: z.string().trim().optional(),
    status: z.string().trim().optional(),
    language: z.string().trim().optional(),

    version: z.coerce
        .number()
        .min(1, { message: DOCUMENTS_FOLDERS_MESSAGES.VERSION_MIN_VALUE_ERROR })
        .optional(),

    title_contains: z.string().trim().optional(),

    effective_date_from: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, DOCUMENTS_FOLDERS_MESSAGES.INVALID_DATE_FORMAT_ERROR)
        .optional(),

    effective_date_to: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, DOCUMENTS_FOLDERS_MESSAGES.INVALID_DATE_FORMAT_ERROR)
        .optional(),
});

export type GetListSchemaType = z.infer<typeof GetListSchema>;