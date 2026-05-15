import { z } from 'zod';
import { UpdateStatusSchema } from './update_status.schema';

export type UpdateStatusRequest = z.infer<typeof UpdateStatusSchema>;
