import type { z } from 'zod';
import { DeleteSchema } from './delete.schema';

export type DeletePayload = z.infer<typeof DeleteSchema>;
