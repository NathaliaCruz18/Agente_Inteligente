import { z } from 'zod';
import { UpdateParamsSchema, UpdateSchema } from './update.schema';

export type UpdateParamsRequest = z.infer<typeof UpdateParamsSchema>;
export type UpdateRequest = z.infer<typeof UpdateSchema>;
