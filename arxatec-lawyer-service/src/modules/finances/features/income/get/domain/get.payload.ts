import { z } from 'zod';
import { GetSchema } from './get.schema';

export type GetRequest = z.infer<typeof GetSchema>;
