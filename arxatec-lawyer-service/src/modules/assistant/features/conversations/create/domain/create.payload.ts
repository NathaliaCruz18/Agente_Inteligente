import { z } from 'zod';
import { CreateSchema } from './create.schema';

export type CreateRequest = z.infer<typeof CreateSchema>;

