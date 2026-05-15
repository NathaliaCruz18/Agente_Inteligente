import type { z } from 'zod';
import { CreateTaskMessageSchema } from './create.schema';

export type CreateTaskMessagePayload = z.infer<typeof CreateTaskMessageSchema>;

export interface CreateTaskMessageRepositoryInput {
  task_id: string;
  user_id: string;
  content: string;
  file_ids?: string[];
}
