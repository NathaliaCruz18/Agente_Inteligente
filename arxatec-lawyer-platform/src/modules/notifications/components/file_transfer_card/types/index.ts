import type {
    ProcessingStage,
    StageRecord,
} from "@/hooks/use_file_processing/types";
import type { Notification } from "@/types";
import type { FileProcessingStatus } from "@/types/documents";

export interface FileTransferCardProps {
    localId: string;
    persistedNotificationsByFileId: Map<string, Notification>;
    /** Cuando se provee, el botón descartar solo limpia los stores en memoria
     *  sin llamar a deleteNotification en el servidor. Útil para contextos de
     *  toast de sesión donde el dismiss no debe borrar el inbox persistido. */
    onDismiss?: () => void;
}

export interface PersistedProcessingSnapshot {
    status?: FileProcessingStatus;
    progress?: number;
    currentStage?: ProcessingStage;
    stages: StageRecord[];
    error?: string | null;
    updatedAt?: string;
}
