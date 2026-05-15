import { z } from 'zod';
import { RestoreSchema } from './restore.schema';

export type RestoreFolderRequest = z.infer<typeof RestoreSchema>;
