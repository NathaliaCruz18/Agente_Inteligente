import type { z } from 'zod';
import type { DeleteCustomFieldParamsSchema } from './delete.schema';

export type DeleteCustomFieldParams = z.infer<typeof DeleteCustomFieldParamsSchema>;
