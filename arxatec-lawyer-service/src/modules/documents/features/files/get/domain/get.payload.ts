import { z } from 'zod';
import { GetFileSchema } from './get.schema';

export type GetFileRequest = z.infer<typeof GetFileSchema>;
