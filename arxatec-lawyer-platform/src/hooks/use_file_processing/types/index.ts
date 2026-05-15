import type { FileProcessingStatus } from "@/types/documents";
import { FILE_PROCESSING_STATUS } from "@/types/documents";

export const PROCESSING_STAGE = {
  QUEUED: FILE_PROCESSING_STATUS.QUEUED,
  TRANSCRIPTION: "transcription",
  EMBEDDING: "embedding",
  ENTITIES: "entities",
  TIMELINE: "timeline",
  SYNC: "sync",
} as const;

export type ProcessingStage =
  (typeof PROCESSING_STAGE)[keyof typeof PROCESSING_STAGE];

export const PROCESSING_STAGE_ORDER = [
  PROCESSING_STAGE.QUEUED,
  PROCESSING_STAGE.TRANSCRIPTION,
  PROCESSING_STAGE.EMBEDDING,
  PROCESSING_STAGE.ENTITIES,
  PROCESSING_STAGE.TIMELINE,
  PROCESSING_STAGE.SYNC,
] as const satisfies readonly ProcessingStage[];

export const STAGE_STATUS = {
  PENDING: "pending",
  PROCESSING: "processing",
  COMPLETED: "completed",
  FAILED: "failed",
  SKIPPED: "skipped",
} as const;

export type StageStatus = (typeof STAGE_STATUS)[keyof typeof STAGE_STATUS];

export interface StageRecord {
  stage: ProcessingStage;
  status: StageStatus;
  started_at?: string;
  completed_at?: string;
  message?: string;
  warning?: string;
}

export interface FileProcessingEvent {
  fileId: string;
  fileName: string;
  status: FileProcessingStatus;
  progress: number;
  currentStage?: ProcessingStage;
  stages: StageRecord[];
  error?: string | null;
  updatedAt: string;
}

export interface FileProcessingProgress {
  fileId: string;
  progress: number;
  currentStage?: ProcessingStage;
  stages: StageRecord[];
  updatedAt?: string;
}
