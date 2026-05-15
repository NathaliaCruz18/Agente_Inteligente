import type { z } from 'zod';
import { CreateSchema } from './create.schema';

export type CreatePayload = z.infer<typeof CreateSchema>;
