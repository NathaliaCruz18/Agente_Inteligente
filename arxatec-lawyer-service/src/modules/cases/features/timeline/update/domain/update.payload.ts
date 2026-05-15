import type { z } from 'zod';
import { UpdateSchema } from './update.schema';

export type UpdatePayload = z.infer<typeof UpdateSchema>;
