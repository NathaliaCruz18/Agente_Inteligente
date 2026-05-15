import { z } from 'zod';
import { UpdateTagParamsSchema, UpdateTagSchema } from './update.schema';

export type UpdateTagParams = z.infer<typeof UpdateTagParamsSchema>;
export type UpdateTagBody = z.infer<typeof UpdateTagSchema>;
