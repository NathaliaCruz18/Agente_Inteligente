import type { z } from 'zod';
import { UpdateRequestSchema } from './update.schema';

export type UpdatePayload = z.infer<typeof UpdateRequestSchema>;
