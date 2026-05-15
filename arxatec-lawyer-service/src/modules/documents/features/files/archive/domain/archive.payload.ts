import type { z } from 'zod';
import type { ArchiveSchema } from './archive.schema';

export type ArchivePayload = z.infer<typeof ArchiveSchema>;
