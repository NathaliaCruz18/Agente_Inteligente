import { z } from 'zod';
import { DeleteSchema } from './delete.schema';

export type DeleteRequest = z.infer<typeof DeleteSchema>;
