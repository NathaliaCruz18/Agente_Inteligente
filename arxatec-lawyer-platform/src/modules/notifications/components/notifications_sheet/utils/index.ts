import type { Notification } from "@/types";
import { isFileProcessingStatus } from "@/types/documents";
import type { StructuredFileProcessingNotification } from "../types";

export const getNotificationMetadataRecord = (
    notification: Notification,
): Record<string, unknown> | null => {
    if (!notification.metadata || typeof notification.metadata !== "object") {
        return null;
    }

    return Array.isArray(notification.metadata)
        ? null
        : (notification.metadata as Record<string, unknown>);
};

export const getStructuredFileProcessingNotification = (
    notification: Notification,
): StructuredFileProcessingNotification | null => {
    if (notification.type !== "file_processing") return null;

    const metadata = getNotificationMetadataRecord(notification);
    if (!metadata) return null;

    const fileId = metadata.file_id;
    const status = metadata.status;

    if (typeof fileId !== "string") return null;

    return {
        fileId,
        status: isFileProcessingStatus(status) ? status : undefined,
    };
};

export const getNotificationTimestamp = (notification: Notification): number => {
    const createdAt = notification.created_at;
    const parsed =
        createdAt instanceof Date ? createdAt.getTime() : new Date(createdAt).getTime();

    return Number.isNaN(parsed) ? 0 : parsed;
};

export const buildPersistedNotificationsByFileId = (
    notifications: Notification[],
): Map<string, Notification> => {
    const next = new Map<string, Notification>();

    for (const notification of notifications) {
        const structured = getStructuredFileProcessingNotification(notification);
        if (!structured) continue;

        const existing = next.get(structured.fileId);

        if (!existing) {
            next.set(structured.fileId, notification);
            continue;
        }

        const existingTimestamp = getNotificationTimestamp(existing);
        const currentTimestamp = getNotificationTimestamp(notification);

        if (currentTimestamp >= existingTimestamp) {
            next.set(structured.fileId, notification);
        }
    }

    return next;
};
