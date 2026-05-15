import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useShallow } from "zustand/react/shallow";
import { UPLOAD_STATUS, useUploadProgressStore } from "@/hooks/use_upload_progress";
import { useFileProcessingStore } from "@/hooks/use_file_processing/store";
import { NOTIFICATIONS_QUERY_KEY } from "@/modules/notifications/constants";
import { deleteNotification } from "@/modules/notifications/services";
import {
  DEFAULT_PROCESSING_LABEL,
  PROCESSING_STATUS_LABELS,
  STAGE_LABELS,
  TERMINAL_STATUSES,
} from "../../constants";
import { FILE_PROCESSING_STATUS } from "@/types/documents";
import type { FileTransferCardProps } from "../../types";
import {
  getMostAdvancedStatus,
  getPersistedProcessingSnapshot,
  mergeStageCollections,
  safeParseDate,
} from "../../utils";

export const useFileTransferCard = ({
  localId,
  persistedNotificationsByFileId,
  onDismiss,
}: FileTransferCardProps) => {
  const [showDetails, setShowDetails] = useState(false);
  const queryClient = useQueryClient();

  const entry = useUploadProgressStore(
    useShallow((state) => state.files[localId])
  );
  const removeUploadEntry = useUploadProgressStore((state) => state.remove);

  const backendFileId = entry?.backendFileId;

  const processingEntry = useFileProcessingStore(
    useShallow((state) =>
      backendFileId ? state.files[backendFileId] : undefined
    )
  );
  const removeProcessingFile = useFileProcessingStore(
    (state) => state.removeFile
  );

  const persistedNotification = backendFileId
    ? persistedNotificationsByFileId.get(backendFileId)
    : undefined;

  const persistedSnapshot = useMemo(
    () => getPersistedProcessingSnapshot(persistedNotification),
    [persistedNotification]
  );

  const { mutateAsync: deleteNotificationMutation, isPending: isDeleting } =
    useMutation({
      mutationFn: (notificationId: string) =>
        deleteNotification(notificationId),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
      },
      onError: (error: Error) => {
        toast.error("Error al eliminar la notificación", {
          description: error.message,
        });
      },
    });

  const isUploading = entry?.uploadStatus === UPLOAD_STATUS.UPLOADING;
  const isUploadFailed = entry?.uploadStatus === UPLOAD_STATUS.FAILED;
  const isUploadCompleted = entry?.uploadStatus === UPLOAD_STATUS.UPLOADED;

  const effectiveProcessingStatus = getMostAdvancedStatus(
    processingEntry?.status,
    persistedSnapshot.status
  );

  const isProcessingTerminal =
    !!effectiveProcessingStatus &&
    TERMINAL_STATUSES.has(effectiveProcessingStatus);

  const effectiveStages = useMemo(
    () =>
      mergeStageCollections(
        processingEntry?.stages ?? [],
        persistedSnapshot.stages ?? []
      ),
    [processingEntry?.stages, persistedSnapshot.stages]
  );

  const effectiveCurrentStage = useMemo(() => {
    if (isProcessingTerminal) {
      return persistedSnapshot.currentStage ?? processingEntry?.currentStage;
    }

    return processingEntry?.currentStage ?? persistedSnapshot.currentStage;
  }, [
    isProcessingTerminal,
    persistedSnapshot.currentStage,
    processingEntry?.currentStage,
  ]);

  const effectiveError =
    processingEntry?.error ?? persistedSnapshot.error ?? null;

  const effectiveUpdatedAt = useMemo(() => {
    if (isProcessingTerminal) {
      return (
        persistedNotification?.updated_at ??
        persistedSnapshot.updatedAt ??
        processingEntry?.updatedAt ??
        entry?.startedAt
      );
    }

    return (
      processingEntry?.updatedAt ??
      persistedNotification?.updated_at ??
      persistedSnapshot.updatedAt ??
      entry?.startedAt
    );
  }, [
    isProcessingTerminal,
    persistedNotification?.updated_at,
    persistedSnapshot.updatedAt,
    processingEntry?.updatedAt,
    entry?.startedAt,
  ]);

  const isWaitingForProcessingEvent = Boolean(
    isUploadCompleted && !processingEntry && !persistedSnapshot.status
  );

  const processingProgress = (() => {
    if (!isUploadCompleted) return entry?.uploadProgress ?? 0;

    if (
      effectiveProcessingStatus === FILE_PROCESSING_STATUS.COMPLETED ||
      effectiveProcessingStatus === FILE_PROCESSING_STATUS.PARTIALLY_COMPLETED
    ) {
      return 100;
    }

    if (effectiveProcessingStatus === FILE_PROCESSING_STATUS.FAILED) {
      return processingEntry?.progress ?? persistedSnapshot.progress ?? 100;
    }

    return processingEntry?.progress ?? persistedSnapshot.progress ?? 0;
  })();

  const currentStageLabel = effectiveCurrentStage
    ? STAGE_LABELS[effectiveCurrentStage]
    : null;

  const processingStatusLabel = effectiveProcessingStatus
    ? currentStageLabel && !isProcessingTerminal
      ? currentStageLabel
      : PROCESSING_STATUS_LABELS[effectiveProcessingStatus]
    : null;

  const displayProcessingLabel = isWaitingForProcessingEvent
    ? DEFAULT_PROCESSING_LABEL
    : processingStatusLabel ?? DEFAULT_PROCESSING_LABEL;

  const lastUpdatedDate =
    safeParseDate(effectiveUpdatedAt) ??
    safeParseDate(entry?.startedAt) ??
    new Date();

  const hasDetails =
    effectiveStages.length > 0 ||
    Boolean(effectiveError) ||
    Boolean(persistedNotification?.description);

  const toggleDetails = () => {
    setShowDetails((current) => !current);
  };

  const handleDismiss = async () => {
    if (onDismiss) {
      // Contexto de toast de sesión: solo limpia stores en memoria, no borra
      // la notificación del servidor para no afectar el inbox persistido.
      if (backendFileId) {
        removeProcessingFile(backendFileId);
      }
      removeUploadEntry(localId);
      onDismiss();
      return;
    }

    if (persistedNotification?.id) {
      await toast.promise(
        deleteNotificationMutation(persistedNotification.id),
        {
          loading: "Eliminando notificación...",
          success: "Notificación eliminada correctamente.",
        }
      );
    }

    if (backendFileId) {
      removeProcessingFile(backendFileId);
    }

    removeUploadEntry(localId);
  };

  return {
    entry,
    isUploading,
    isUploadFailed,
    isUploadCompleted,
    isDeleting,
    showDetails,
    toggleDetails,
    displayProcessingLabel,
    processingProgress,
    effectiveProcessingStatus,
    effectiveStages,
    effectiveError,
    lastUpdatedDate,
    hasDetails,
    persistedNotification,
    handleDismiss,
  };
};
