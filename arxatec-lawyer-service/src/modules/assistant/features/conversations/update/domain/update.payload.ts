import { z } from 'zod';
import { UpdateSchema } from './update.schema';

export type UpdateRequest = z.infer<typeof UpdateSchema>;

