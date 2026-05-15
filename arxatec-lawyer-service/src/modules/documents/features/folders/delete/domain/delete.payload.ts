import { z } from 'zod';
import { DeleteSchema } from './delete.schema';

export type DeleteFolderRequest = z.infer<typeof DeleteSchema>;
