import { z } from 'zod';
import { DetectSyncSchema } from './detect_sync.schema';

export type DetectSyncPayload = z.infer<typeof DetectSyncSchema>;
