export const NOTIFICATION_TYPE = {
  INFO: 'info',
  SUCCESS: 'success',
  ERROR: 'error',
  ALERT: 'alert',
  FILE_PROCESSING: 'file_processing',
} as const;

export type NotificationType = (typeof NOTIFICATION_TYPE)[keyof typeof NOTIFICATION_TYPE];

export interface Notification {
  id: string;
  title: string;
  description: string;
  type: NotificationType;
  created_at: Date;
  updated_at?: Date;
  receiver_id: string;
  sender_id?: string | null;
  url?: string | null;
  is_read?: boolean;
  workspace_id?: string | null;
  metadata?: Record<string, unknown> | null;
}
