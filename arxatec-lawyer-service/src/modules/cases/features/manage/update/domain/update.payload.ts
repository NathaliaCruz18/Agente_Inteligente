import { UpdateParamsSchema, UpdateSchema } from './update.schema';
import { z } from 'zod';

export type UpdateParams = z.infer<typeof UpdateParamsSchema>;
export type UpdateRequest = z.infer<typeof UpdateSchema>;
