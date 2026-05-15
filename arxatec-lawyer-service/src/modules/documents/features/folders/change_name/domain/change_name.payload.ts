import { z } from 'zod';
import { ChangeNameSchema } from './change_name.schema';

export type ChangeNameRequest = z.infer<typeof ChangeNameSchema>;
