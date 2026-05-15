import { z } from 'zod';
import { CreateTagSchema } from './create.schema';

export type CreateTagBody = z.infer<typeof CreateTagSchema>;
