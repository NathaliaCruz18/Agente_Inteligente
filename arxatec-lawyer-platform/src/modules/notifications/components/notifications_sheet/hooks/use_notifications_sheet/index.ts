import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useShallow } from "zustand/react/shallow";
import { UPLOAD_STATUS, useUploadProgressStore } from "@/hooks/use_upload_progress";
import { useFileProcessingStore } from "@/hooks/use_file_processing/store";
import { NOTIFICATIONS_QUERY_KEY } from "@/modules/notifications/constants";
import { getNotifications } from "@/modules/notifications/services";
import {
    RECENT_ACTIVITY_WINDOW_MS,
    TERMINAL_PROCESSING_STATUSES,
} from "../../constants";
import {
    buildPersistedNotificationsByFileId,
    getNotificationTimestamp,
    getStructuredFileProcessingNotification,
} from "../../utils";
import type { NotificationFeedItem } from "../../types";

export const useNotificationsSheet = (open: boolean) => {
    const uploadEntries = useUploadProgressStore(
        useShallow((state) => Object.values(state.files)),
    );

    const processingEntries = useFileProcessingStore(
        useShallow((state) => Object.values(state.files)),
    );

    const activeUploadIds = useMemo(
        () =>
            uploadEntries
                .filter((entry) => entry.uploadStatus === UPLOAD_STATUS.UPLOADING)
                .map((entry) => entry.localId)
                .sort(),
        [uploadEntries],
    );

    const liveProcessingEntries = useMemo(
        () =>
            processingEntries.filter(
                (entry) => !TERMINAL_PROCESSING_STATUSES.has(entry.status),
            ),
        [processingEntries],
    );

    const activeProcessingFileIds = useMemo(
        () => liveProcessingEntries.map((entry) => entry.fileId).sort(),
        [liveProcessingEntries],
    );

    const representedBackendFileIds = useMemo(
        () =>
            new Set(
                uploadEntries
                    .map((entry) => entry.backendFileId)
                    .filter((fileId): fileId is string => typeof fileId === "string"),
            ),
        [uploadEntries],
    );

    const representedProcessingFileIds = useMemo(
        () => new Set(liveProcessingEntries.map((entry) => entry.fileId)),
        [liveProcessingEntries],
    );

    const hasLiveTransfers =
        uploadEntries.length > 0 || liveProcessingEntries.length > 0;

    const activitySignature = useMemo(
        () => [...activeUploadIds, ...activeProcessingFileIds].sort().join("|"),
        [activeProcessingFileIds, activeUploadIds],
    );

    const [recentActivityUntil, setRecentActivityUntil] = useState<number | null>(
        null,
    );

    const isRecentActivityWindowOpen =
        recentActivityUntil !== null && Date.now() < recentActivityUntil;

    useEffect(() => {
        if (!hasLiveTransfers) return;

        setRecentActivityUntil(Date.now() + RECENT_ACTIVITY_WINDOW_MS);
    }, [activitySignature, hasLiveTransfers]);

    useEffect(() => {
        if (!recentActivityUntil) return;

        const delay = recentActivityUntil - Date.now();
        if (delay <= 0) {
            setRecentActivityUntil(null);
            return;
        }

        const timeoutId = window.setTimeout(() => {
            setRecentActivityUntil(null);
        }, delay);

        return () => window.clearTimeout(timeoutId);
    }, [recentActivityUntil]);

    const shouldEnableNotificationsQuery =
        open || hasLiveTransfers || isRecentActivityWindowOpen;

    const shouldPollNotifications = hasLiveTransfers || isRecentActivityWindowOpen;

    const { data, isPending, isError } = useQuery({
        queryKey: NOTIFICATIONS_QUERY_KEY,
        queryFn: getNotifications,
        enabled: shouldEnableNotificationsQuery,
        refetchInterval: shouldPollNotifications ? 5_000 : false,
        refetchIntervalInBackground: false,
        refetchOnWindowFocus: open,
        refetchOnReconnect: shouldEnableNotificationsQuery,
    });

    const notifications = data ?? [];

    const persistedNotificationsByFileId = useMemo(
        () => buildPersistedNotificationsByFileId(notifications),
        [notifications],
    );

    const visibleNotifications = useMemo(
        () =>
            notifications.filter((notification) => {
                const structured = getStructuredFileProcessingNotification(notification);

                if (!structured) return true;

                return (
                    !representedBackendFileIds.has(structured.fileId) &&
                    !representedProcessingFileIds.has(structured.fileId)
                );
            }),
        [notifications, representedBackendFileIds, representedProcessingFileIds],
    );

    const feedItems = useMemo<NotificationFeedItem[]>(() => {
        const fileTransferItems: NotificationFeedItem[] = uploadEntries.map((entry) => ({
            kind: "file_transfer",
            localId: entry.localId,
            timestamp: new Date(entry.startedAt).getTime() || Date.now(),
        }));

        const notificationItems: NotificationFeedItem[] = visibleNotifications.map(
            (notification) => ({
                kind: "notification",
                notification,
                timestamp: getNotificationTimestamp(notification),
            }),
        );

        return [...fileTransferItems, ...notificationItems].sort(
            (a, b) => b.timestamp - a.timestamp,
        );
    }, [uploadEntries, visibleNotifications]);

    return {
        hasLiveTransfers,
        isPending,
        isError,
        persistedNotificationsByFileId,
        feedItems,
    };
};