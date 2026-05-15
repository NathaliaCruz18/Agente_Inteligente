import type { GetListSchemaType } from './get_list.schema';

export type GetListQuery = GetListSchemaType;

// File response
export type GetListResponseMessageFile = {
  id: string;
  file_id: string;
  added_at: string;
  file: {
    id: string;
    name: string;
    key: string;
    mime_type: string | null;
    size: number | null;
  };
};

export type GetListResponseMessageReference = {
  id: string;
  sort_order: number;
  file_key: string | null;
  title_reference: string | null;
  created_at: string;
};

// Message response
export type GetListResponseMessage = {
  id: string;
  conversation_id: string;
  role: string;
  content: string;
  created_at: string;
  message_files?: GetListResponseMessageFile[];
  message_references?: GetListResponseMessageReference[];
};

export type GetListResponse = GetListResponseMessage[];
