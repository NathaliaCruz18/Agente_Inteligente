import type { z } from 'zod';
import { GetSchema } from './get.schema';

export type GetPayload = z.infer<typeof GetSchema>;
