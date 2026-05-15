import { z } from 'zod';
import { GetSchema } from './get.schema';

export type GetRequest = z.infer<typeof GetSchema>;

export interface GetResponse {
  id: string;
  title: string | null;
  is_draft: boolean;
  folder_id: string | null;
  created_at: string;
  updated_at: string;
}
