import { z } from 'zod';
import { UploadAttachmentSchema } from './upload.schema';

export type UploadAttachmentRequest = z.infer<typeof UploadAttachmentSchema>;
