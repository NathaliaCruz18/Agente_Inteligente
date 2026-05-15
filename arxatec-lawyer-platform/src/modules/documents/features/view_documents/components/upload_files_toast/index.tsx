import { toast } from "sonner";
import { useEffect, useMemo, useRef } from "react";
import { Button, ScrollArea } from "arxatec-ui";
import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import type { Notification } from "@/types";
import {
  FILE_PROCESSING_STATUS,
  FILE_PROCESSING_TERMINAL_SET,
  type FileProcessingStatus,
} from "@/types/documents";
import {
  UPLOAD_STATUS,
  useUploadProgressStore,
} from "@/hooks/use_upload_progress";
import { useFileProcessingStore } from "@/hooks/use_file_processing/store";
import { FileTransferCard } from "@/modules/notifications/components/file_transfer_card";
import { NOTIFICATIONS_QUERY_KEY } from "@/modules/notifications/constants";
import { getNotifications } from "@/modules/notifications/services";
import {
  buildPersistedNotificationsByFileId,
  getStructuredFileProcessingNotification,
} from "@/modules/notifications/components/notifications_sheet/utils";

interface Props {
  localIds: string[];
}

const EMPTY_NOTIFICATIONS: Map<string, Notification> = new Map();
const noop = () => {};

// El estado "efectivo" combina el store en memoria (socket) con la notificación
// persistida (polling). Reproduce la lógica de useFileTransferCard para que el
// toast avance aunque se pierda un evento de socket.
const getEffectiveProcessingStatus = (
  storeStatus: FileProcessingStatus | undefined,
  persistedNotification: Notification | undefined
): FileProcessingStatus | undefined => {
  if (storeStatus && FILE_PROCESSING_TERMINAL_SET.has(storeStatus)) {
    return storeStatus;
  }

  const structured = persistedNotification
    ? getStructuredFileProcessingNotification(persistedNotification)
    : null;

  if (
    structured?.status &&
    FILE_PROCESSING_TERMINAL_SET.has(structured.status)
  ) {
    return structured.status;
  }

  return storeStatus ?? structured?.status;
};

// Lector pasivo de la caché de notificaciones: no lanza fetch propio ni
// establece polling. Si el panel de notificaciones ya populó la caché,
// el toast se beneficia de esos datos para el estado de procesamiento.
// Trade-off documentado: si un evento de socket se pierde y el panel de
// notificaciones nunca se abrió, el procesamiento puede quedar en estado
// "pendiente" en el toast hasta que el usuario abra el panel (que sí fetcha).
const useUploadActivity = () => {
  const uploadEntries = useUploadProgressStore((s) => s.files);
  const processingEntries = useFileProcessingStore((s) => s.files);

  const { data: notifications } = useQuery({
    queryKey: NOTIFICATIONS_QUERY_KEY,
    queryFn: getNotifications,
    enabled: false,
  });

  const persistedNotificationsByFileId = useMemo(
    () =>
      notifications
        ? buildPersistedNotificationsByFileId(notifications)
        : EMPTY_NOTIFICATIONS,
    [notifications]
  );

  return {
    uploadEntries,
    processingEntries,
    persistedNotificationsByFileId,
  };
};

const ToastContent: React.FC<{
  localIds: string[];
  onClose: () => void;
}> = ({ localIds, onClose }) => {
  const { uploadEntries, processingEntries, persistedNotificationsByFileId } =
    useUploadActivity();

  const visibleIds = useMemo(
    () => localIds.filter((id) => Boolean(uploadEntries[id])),
    [localIds, uploadEntries]
  );

  const finishedCount = useMemo(() => {
    let count = 0;
    for (const id of visibleIds) {
      const entry = uploadEntries[id];
      if (!entry) continue;
      if (entry.uploadStatus === UPLOAD_STATUS.FAILED) {
        count += 1;
        continue;
      }
      if (entry.uploadStatus !== UPLOAD_STATUS.UPLOADED) continue;
      if (!entry.backendFileId) {
        count += 1;
        continue;
      }

      const processing = processingEntries[entry.backendFileId];
      const persisted = persistedNotificationsByFileId.get(entry.backendFileId);
      const effectiveStatus = getEffectiveProcessingStatus(
        processing?.status,
        persisted
      );

      if (!effectiveStatus) {
        count += 1;
        continue;
      }

      if (FILE_PROCESSING_TERMINAL_SET.has(effectiveStatus)) {
        count += 1;
      }
    }
    return count;
  }, [
    visibleIds,
    uploadEntries,
    processingEntries,
    persistedNotificationsByFileId,
  ]);

  if (visibleIds.length === 0) return null;

  return (
    <div className="w-[320px] sm:w-[420px] rounded-md border border-border bg-card relative">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <h4 className="text-sm font-medium text-foreground">
          Subiendo archivos
        </h4>
        <div className="flex items-center gap-2">
          <span className="text-xs font-normal text-muted-foreground">
            {finishedCount}/{visibleIds.length}
          </span>
          <Button
            variant="secondary"
            size="icon"
            className="size-6 absolute -right-2 -top-2"
            aria-label="Cerrar"
            onClick={onClose}
          >
            <X className="size-3.5" />
          </Button>
        </div>
      </div>
      <ScrollArea className="h-[420px] w-full">
        <div className="divide-y divide-border">
          {visibleIds.map((localId) => (
            <FileTransferCard
              key={localId}
              localId={localId}
              persistedNotificationsByFileId={persistedNotificationsByFileId}
              onDismiss={noop}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};

export const UploadFilesToast: React.FC<Props> = ({ localIds }) => {
  const toastIdRef = useRef<string | number | null>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dismissedKeyRef = useRef<string | null>(null);

  const { uploadEntries, processingEntries, persistedNotificationsByFileId } =
    useUploadActivity();

  const localIdsKey = localIds.join("|");

  const isAllFinished = useMemo(() => {
    if (localIds.length === 0) return true;
    return localIds.every((id) => {
      const entry = uploadEntries[id];
      if (!entry) return true;
      if (entry.uploadStatus === UPLOAD_STATUS.UPLOADING) return false;
      if (entry.uploadStatus === UPLOAD_STATUS.FAILED) return true;
      if (!entry.backendFileId) return true;

      const processing = processingEntries[entry.backendFileId];
      const persisted = persistedNotificationsByFileId.get(entry.backendFileId);
      const effectiveStatus = getEffectiveProcessingStatus(
        processing?.status,
        persisted
      );

      if (!effectiveStatus) return true;
      return FILE_PROCESSING_TERMINAL_SET.has(effectiveStatus);
    });
  }, [
    localIds,
    uploadEntries,
    processingEntries,
    persistedNotificationsByFileId,
  ]);

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current !== null) {
        clearTimeout(closeTimeoutRef.current);
        closeTimeoutRef.current = null;
      }
      if (toastIdRef.current !== null) {
        toast.dismiss(toastIdRef.current);
        toastIdRef.current = null;
      }
    };
  }, []);

  // Solo sincronizar el JSX del toast cuando cambia el conjunto de archivos.
  // Si llamamos toast.custom en cada tick de upload/procesamiento, Sonner reemplaza
  // toast.jsx y se remonta el árbol: el Progress deja de animarse y Zustand parpadea.
  // El propio ToastContent se encarga de suscribirse a stores y al polling de
  // notificaciones, así que no necesita re-montarse para actualizar.
  useEffect(() => {
    if (localIds.length === 0) {
      if (toastIdRef.current !== null) {
        toast.dismiss(toastIdRef.current);
        toastIdRef.current = null;
      }
      return;
    }

    // Si el usuario cerró manualmente este lote, no lo volvemos a abrir hasta
    // que cambie el conjunto de archivos (nuevo localIdsKey).
    if (dismissedKeyRef.current === localIdsKey) return;

    const handleClose = () => {
      if (toastIdRef.current !== null) {
        toast.dismiss(toastIdRef.current);
        toastIdRef.current = null;
      }
      if (closeTimeoutRef.current !== null) {
        clearTimeout(closeTimeoutRef.current);
        closeTimeoutRef.current = null;
      }
      dismissedKeyRef.current = localIdsKey;
    };

    const content = () => (
      <ToastContent localIds={localIds} onClose={handleClose} />
    );

    if (toastIdRef.current === null) {
      toastIdRef.current = toast.custom(content, { duration: Infinity });
    } else {
      toast.custom(content, {
        id: toastIdRef.current,
        duration: Infinity,
      });
    }
  }, [localIdsKey]);

  useEffect(() => {
    if (localIds.length === 0) {
      if (closeTimeoutRef.current !== null) {
        clearTimeout(closeTimeoutRef.current);
        closeTimeoutRef.current = null;
      }
      return;
    }

    if (!isAllFinished) {
      if (closeTimeoutRef.current !== null) {
        clearTimeout(closeTimeoutRef.current);
        closeTimeoutRef.current = null;
      }
      return;
    }

    if (closeTimeoutRef.current !== null) return;

    // Si el usuario ya cerró manualmente el toast, no mostrar el resumen.
    if (dismissedKeyRef.current === localIdsKey) return;

    closeTimeoutRef.current = setTimeout(() => {
      if (toastIdRef.current !== null) {
        toast.dismiss(toastIdRef.current);
        toastIdRef.current = null;
      }
      closeTimeoutRef.current = null;

      const filesSnapshot = useUploadProgressStore.getState().files;
      const processingSnapshot = useFileProcessingStore.getState().files;

      const entries = localIds.map((id) => filesSnapshot[id]).filter(Boolean);
      const successCount = entries.filter((entry) => {
        if (entry.uploadStatus !== UPLOAD_STATUS.UPLOADED) return false;
        if (!entry.backendFileId) return true;

        const processing = processingSnapshot[entry.backendFileId];
        const persisted = persistedNotificationsByFileId.get(
          entry.backendFileId
        );
        const effectiveStatus = getEffectiveProcessingStatus(
          processing?.status,
          persisted
        );

        if (!effectiveStatus) return true;
        return (
          effectiveStatus === FILE_PROCESSING_STATUS.COMPLETED ||
          effectiveStatus === FILE_PROCESSING_STATUS.PARTIALLY_COMPLETED
        );
      }).length;
      const errorCount = entries.filter((entry) => {
        if (entry.uploadStatus === UPLOAD_STATUS.FAILED) return true;
        if (!entry.backendFileId) return false;

        const processing = processingSnapshot[entry.backendFileId];
        const persisted = persistedNotificationsByFileId.get(
          entry.backendFileId
        );
        const effectiveStatus = getEffectiveProcessingStatus(
          processing?.status,
          persisted
        );

        return effectiveStatus === FILE_PROCESSING_STATUS.FAILED;
      }).length;

      if (errorCount === 0 && successCount > 0) {
        toast.success(
          successCount > 1
            ? `${successCount} archivos subidos correctamente`
            : "Archivo subido correctamente"
        );
      } else if (errorCount > 0 && successCount === 0) {
        let errorMessage = "Error al subir el archivo";

        for (const id of localIds) {
          const entry = filesSnapshot[id];
          if (
            entry?.uploadStatus === UPLOAD_STATUS.FAILED &&
            entry.errorMessage
          ) {
            errorMessage = entry.errorMessage;
            break;
          }
        }

        toast.error(
          errorCount > 1
            ? `Error al subir ${errorCount} archivos: ${errorMessage}`
            : errorMessage
        );
      } else if (errorCount > 0 && successCount > 0) {
        toast.warning(
          `${successCount} archivo${successCount > 1 ? "s" : ""} subido${
            successCount > 1 ? "s" : ""
          }, ${errorCount} con error${errorCount > 1 ? "es" : ""}`
        );
      }
    }, 600);
  }, [isAllFinished, localIds, persistedNotificationsByFileId]);

  return null;
};
