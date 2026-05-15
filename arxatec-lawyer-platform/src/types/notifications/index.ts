export type NOTIFICATION_TYPE =
  | "info"
  | "success"
  | "error"
  | "alert"
  | "file_processing";

export interface Notification {
  id: string;
  title: string;
  description: string;
  type: NOTIFICATION_TYPE;
  created_at: Date;
  updated_at?: Date;
  receiver_id: string;
  sender_id?: string | null;
  url?: string | null;
  is_read?: boolean;
  workspace_id?: string | null;
  metadata?: Record<string, unknown> | null;
}
