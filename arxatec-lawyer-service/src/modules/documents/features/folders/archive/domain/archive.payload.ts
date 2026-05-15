import { z } from 'zod';
import { ArchiveSchema } from './archive.schema';

export type ArchiveFolderRequest = z.infer<typeof ArchiveSchema>;
