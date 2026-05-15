import { z } from 'zod';
import { DeleteAttachmentSchema } from './delete.schema';

export type DeleteAttachmentRequest = z.infer<typeof DeleteAttachmentSchema>;
