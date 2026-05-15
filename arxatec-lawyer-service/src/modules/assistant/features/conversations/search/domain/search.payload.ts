import { z } from 'zod';
import { SearchSchema } from './search.schema';

export type SearchRequest = z.infer<typeof SearchSchema>;

export interface SearchMatchItem {
  message_id: string;
  content: string;
  role: string;
  created_at: Date;
}

export interface SearchResultItem {
  conversation_id: string;
  title: string | null;
  updated_at: string;
  matches: SearchMatchItem[];
}

export type SearchResponse = SearchResultItem[];
