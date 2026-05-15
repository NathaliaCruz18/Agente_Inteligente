import type { Notification } from "@/types";
import type { FileProcessingStatus } from "@/types/documents";

export interface NotificationsSheetProps {
    open: boolean;
    setOpen: (open: boolean) => void;
}

export interface StructuredFileProcessingNotification {
    fileId: string;
    status?: FileProcessingStatus;
}

export type NotificationFeedItem =
    | {
        kind: "file_transfer";
        localId: string;
        timestamp: number;
    }
    | {
        kind: "notification";
        notification: Notification;
        timestamp: number;
    };