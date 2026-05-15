import { z } from 'zod';
import { GetFileUrlSchema } from './get_url.schema';

export type GetFileUrlRequest = z.infer<typeof GetFileUrlSchema>;
