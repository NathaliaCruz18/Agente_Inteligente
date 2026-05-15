import { z } from 'zod';
import { RestoreSchema } from './restore.schema';

export type RestoreRequest = z.infer<typeof RestoreSchema>;
