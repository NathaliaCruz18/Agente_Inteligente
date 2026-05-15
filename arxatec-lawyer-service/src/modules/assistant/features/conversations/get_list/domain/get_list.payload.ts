import { z } from 'zod';
import { GetListSchema } from './get_list.schema';

export type GetListRequest = z.infer<typeof GetListSchema>;

export interface ConversationListItem {
  id: string;
  title: string | null;
  is_draft: boolean;
  folder_id: string | null;
  created_at: string;
  updated_at: string;
}

export type GetListResponse = ConversationListItem[];
