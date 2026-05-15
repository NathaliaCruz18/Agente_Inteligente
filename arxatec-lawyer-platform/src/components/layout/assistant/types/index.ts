export interface AssistantConversation {
  id: string;
  title: string;
  is_draft: boolean;
  folder_id: string | null;
  created_at: string;
  updated_at: string;
}
