import type { z } from 'zod';
import type { UpdateCustomFieldBodySchema, UpdateCustomFieldParamsSchema } from './update.schema';

export type UpdateCustomFieldParams = z.infer<typeof UpdateCustomFieldParamsSchema>;
export type UpdateCustomFieldBody = z.infer<typeof UpdateCustomFieldBodySchema>;
