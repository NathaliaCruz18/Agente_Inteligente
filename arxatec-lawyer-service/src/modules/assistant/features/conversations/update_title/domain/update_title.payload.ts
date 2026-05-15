import { z } from 'zod';
import { UpdateTitleParamsSchema, UpdateTitleQuerySchema } from './update_title.schema';

export type UpdateTitleParams = z.infer<typeof UpdateTitleParamsSchema>;
export type UpdateTitleQuery = z.infer<typeof UpdateTitleQuerySchema>;

export interface UpdateTitleResponse {
  id: string;
  title: string | null;
  updated_at: Date;
}

