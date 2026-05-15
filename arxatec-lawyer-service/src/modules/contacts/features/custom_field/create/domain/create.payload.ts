import type { z } from 'zod';
import type { CreateCustomFieldBodySchema, CreateCustomFieldParamsSchema } from './create.schema';

export type CreateCustomFieldParams = z.infer<typeof CreateCustomFieldParamsSchema>;
export type CreateCustomFieldBody = z.infer<typeof CreateCustomFieldBodySchema>;
