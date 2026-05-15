import type { z } from 'zod';
import type { DownloadSchema, DownloadItemSchema } from './download.schema';

export type DownloadRequest = z.infer<typeof DownloadSchema>;
export type DownloadItem = z.infer<typeof DownloadItemSchema>;
