import {
  PROCESSING_STAGE,
  type ProcessingStage,
} from "@/hooks/use_file_processing/types";
import {
  FILE_PROCESSING_STATUS,
  FILE_PROCESSING_TERMINAL_SET,
  type FileProcessingStatus,
} from "@/types/documents";

export const DEFAULT_PROCESSING_LABEL = "Preparando documento";

export const STAGE_LABELS: Record<ProcessingStage, string> = {
  [PROCESSING_STAGE.QUEUED]: DEFAULT_PROCESSING_LABEL,
  [PROCESSING_STAGE.TRANSCRIPTION]: "Transcribiendo archivo",
  [PROCESSING_STAGE.EMBEDDING]: "Analizando contenido",
  [PROCESSING_STAGE.ENTITIES]: "Extrayendo información clave",
  [PROCESSING_STAGE.TIMELINE]: "Construyendo contexto del expediente",
  [PROCESSING_STAGE.SYNC]: "Finalizando proceso",
};

export const PROCESSING_STATUS_LABELS: Record<FileProcessingStatus, string> = {
  [FILE_PROCESSING_STATUS.QUEUED]: DEFAULT_PROCESSING_LABEL,
  [FILE_PROCESSING_STATUS.PROCESSING]: "Procesando en segundo plano",
  [FILE_PROCESSING_STATUS.COMPLETED]: "Procesado correctamente",
  [FILE_PROCESSING_STATUS.PARTIALLY_COMPLETED]: "Procesado con advertencias",
  [FILE_PROCESSING_STATUS.FAILED]: "Procesado con incidencia",
};

export const STATUS_PRIORITY: Record<FileProcessingStatus, number> = {
  [FILE_PROCESSING_STATUS.QUEUED]: 0,
  [FILE_PROCESSING_STATUS.PROCESSING]: 1,
  [FILE_PROCESSING_STATUS.COMPLETED]: 2,
  [FILE_PROCESSING_STATUS.PARTIALLY_COMPLETED]: 2,
  [FILE_PROCESSING_STATUS.FAILED]: 2,
};

export const TERMINAL_STATUSES = FILE_PROCESSING_TERMINAL_SET;
