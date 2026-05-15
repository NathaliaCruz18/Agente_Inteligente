import { Notification, NotificationType } from '../../../../../types/notification';
import { getNotificationsByUser } from '../data/get.repository';

export async function getService(userId: string) {
  const result = await getNotificationsByUser(userId);

  const notifications: Notification[] = result.map((n) => ({
    id: n.id,
    title: n.title,
    description: n.description,
    type: n.type as NotificationType,
    created_at: n.created_at,
    updated_at: n.updated_at,
    receiver_id: n.receiver_id,
    sender_id: n.sender_id ?? null,
    url: n.url ?? null,
    is_read: n.is_read,
    workspace_id: n.workspace_id ?? null,
    metadata:
      n.metadata && typeof n.metadata === 'object' && !Array.isArray(n.metadata)
        ? (n.metadata as Record<string, unknown>)
        : null,
  }));

  return notifications;
}
