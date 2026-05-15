import {
  PROCESSING_STAGE,
  STAGE_STATUS,
  type ProcessingStage,
  type StageRecord,
} from "@/hooks/use_file_processing/types";
import type { Notification } from "@/types";
import { isFileProcessingStatus } from "@/types/documents";
import type { PersistedProcessingSnapshot } from "../../types";

const PROCESSING_STAGE_SET = new Set<string>(Object.values(PROCESSING_STAGE));

const STAGE_STATUS_SET = new Set<string>(Object.values(STAGE_STATUS));

const isProcessingStage = (value: unknown): value is ProcessingStage =>
  typeof value === "string" && PROCESSING_STAGE_SET.has(value);

const isStageStatus = (value: unknown): value is StageRecord["status"] =>
  typeof value === "string" && STAGE_STATUS_SET.has(value);

export const getPersistedProcessingSnapshot = (
  notification?: Notification
): PersistedProcessingSnapshot => {
  if (!notification?.metadata || typeof notification.metadata !== "object") {
    return { stages: [] };
  }

  const metadata = notification.metadata as Record<string, unknown>;
  const rawStages = Array.isArray(metadata.stages) ? metadata.stages : [];

  const stages: StageRecord[] = rawStages
    .map((raw): StageRecord | null => {
      if (!raw || typeof raw !== "object") return null;

      const item = raw as Record<string, unknown>;
      if (!isProcessingStage(item.stage) || !isStageStatus(item.status)) {
        return null;
      }

      return {
        stage: item.stage,
        status: item.status,
        started_at:
          typeof item.started_at === "string" ? item.started_at : undefined,
        completed_at:
          typeof item.completed_at === "string" ? item.completed_at : undefined,
        message: typeof item.message === "string" ? item.message : undefined,
        warning: typeof item.warning === "string" ? item.warning : undefined,
      };
    })
    .filter((item): item is StageRecord => item !== null);

  return {
    status: isFileProcessingStatus(metadata.status) ? metadata.status : undefined,
    progress:
      typeof metadata.progress === "number" &&
      Number.isFinite(metadata.progress)
        ? Math.max(0, Math.min(100, metadata.progress))
        : undefined,
    currentStage: isProcessingStage(metadata.current_stage)
      ? metadata.current_stage
      : isProcessingStage(metadata.currentStage)
      ? metadata.currentStage
      : undefined,
    error:
      typeof metadata.error === "string"
        ? metadata.error
        : typeof metadata.error_message === "string"
        ? metadata.error_message
        : undefined,
    updatedAt:
      typeof metadata.updated_at === "string"
        ? metadata.updated_at
        : typeof metadata.updatedAt === "string"
        ? metadata.updatedAt
        : undefined,
    stages,
  };
};
