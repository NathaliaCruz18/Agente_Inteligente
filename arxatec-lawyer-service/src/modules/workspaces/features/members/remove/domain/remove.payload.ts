import z from 'zod';
import { RemoveSchema } from './remove.schema';

export type RemoveRequest = z.infer<typeof RemoveSchema>;
