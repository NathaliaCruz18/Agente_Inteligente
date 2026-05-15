import { z } from 'zod';
import { CreateSchema } from './create.schema';

export type CreateFolderRequest = z.infer<typeof CreateSchema>;
