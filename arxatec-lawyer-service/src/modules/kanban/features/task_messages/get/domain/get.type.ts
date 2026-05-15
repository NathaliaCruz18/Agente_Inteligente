export interface GetTaskMessagesResponse {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  task_id: string;
  sent_by: string;
  sent_name: string;
  sender: {
    first_name: string;
    last_name: string;
    profile_image: string | null;
  };
  attachments?: {
    id: string;
    name: string;
    mime_type: string | null;
    size: number | null;
  }[];
}
