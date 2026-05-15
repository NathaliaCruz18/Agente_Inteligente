import { z } from 'zod';
import { DeleteSchema } from './delete.schema';

export type DeleteParamsRequest = z.infer<typeof DeleteSchema>;
