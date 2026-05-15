import { updateFileProcessing, updateFileProcessingNotification } from '../../core/repository';
import { emitProgress, emitStatus, calculateProgress } from '../../helpers';
import { FILE_PROCESSING_STATUSES } from '../../constants';
import type { FileProcessingStatus, FileSource, ProcessingStage } from '../../constants';
import type { ProcessingMetadata, StageRecord } from '../../types';

interface BuildMetadataParams {
  currentStage: ProcessingStage;
  stages: StageRecord[];
  hasCaseId: boolean;
  startedAt: string;
  warnings: string[];
  error?: string | null;
  completedAt?: string;
}

export function buildProcessingMetadata({
  currentStage,
  stages,
  hasCaseId,
  startedAt,
  warnings,
  error = null,
  completedAt,
}: BuildMetadataParams): ProcessingMetadata {
  return {
    current_stage: currentStage,
    progress: calculateProgress(stages, hasCaseId),
    started_at: startedAt,
    ...(completedAt ? { completed_at: completedAt } : {}),
    warnings: [...warnings],
    error,
    stages,
  };
}

interface SafeUpdateNotificationParams {
  notificationId?: string;
  status: FileProcessingStatus;
  currentStage: ProcessingStage;
  source: FileSource;
  stages: StageRecord[];
  hasCaseId: boolean;
  startedAt: string;
  warnings: string[];
  error?: string | null;
  progress?: number;
  metadataPatch?: Record<string, unknown>;
}

export async function safeUpdateFileProcessingNotification({
  notificationId,
  status,
  currentStage,
  source,
  stages,
  hasCaseId,
  startedAt,
  warnings,
  error = null,
  progress,
  metadataPatch = {},
}: SafeUpdateNotificationParams): Promise<void> {
  if (!notificationId) return;

  const metadata = buildProcessingMetadata({
    currentStage,
    stages,
    hasCaseId,
    startedAt,
    warnings,
    error,
  });

  try {
    await updateFileProcessingNotification({
      notificationId,
      status,
      metadataPatch: {
        source,
        current_stage: currentStage,
        progress: progress ?? metadata.progress ?? 0,
        warnings: metadata.warnings,
        error: error ?? metadata.error ?? null,
        stages: metadata.stages,
        ...metadataPatch,
      },
    });
  } catch {
    // best-effort
  }
}

interface PersistProcessingProgressParams {
  fileId: string;
  workspaceId: string;
  currentStage: ProcessingStage;
  source: FileSource;
  stages: StageRecord[];
  hasCaseId: boolean;
  startedAt: string;
  warnings: string[];
  error?: string | null;
}

export async function persistProcessingProgress({
  fileId,
  workspaceId,
  currentStage,
  source,
  stages,
  hasCaseId,
  startedAt,
  warnings,
  error = null,
}: PersistProcessingProgressParams): Promise<ProcessingMetadata> {
  const metadata = buildProcessingMetadata({
    currentStage,
    stages,
    hasCaseId,
    startedAt,
    warnings,
    error,
  });

  await updateFileProcessing(fileId, FILE_PROCESSING_STATUSES.PROCESSING, metadata);

  emitProgress(workspaceId, fileId, metadata, source);

  return metadata;
}

interface PersistAndEmitStatusParams {
  fileId: string;
  workspaceId: string;
  fileName: string;
  status: FileProcessingStatus;
  currentStage: ProcessingStage;
  source: FileSource;
  stages: StageRecord[];
  hasCaseId: boolean;
  startedAt: string;
  warnings: string[];
  error?: string | null;
  forceCompletedAt?: boolean;
  notificationId?: string;
}

export async function persistAndEmitFileProcessingStatus({
  fileId,
  workspaceId,
  fileName,
  status,
  currentStage,
  source,
  stages,
  hasCaseId,
  startedAt,
  warnings,
  error = null,
  forceCompletedAt = false,
  notificationId,
}: PersistAndEmitStatusParams): Promise<ProcessingMetadata> {
  const completedAt = forceCompletedAt ? new Date().toISOString() : undefined;

  const metadata = buildProcessingMetadata({
    currentStage,
    stages,
    hasCaseId,
    startedAt,
    warnings,
    error,
    completedAt,
  });

  if (
    status === FILE_PROCESSING_STATUSES.COMPLETED ||
    status === FILE_PROCESSING_STATUSES.PARTIALLY_COMPLETED
  ) {
    metadata.progress = 100;
  }

  await updateFileProcessing(fileId, status, metadata);
  emitStatus(workspaceId, fileId, fileName, status, metadata, source);

  await safeUpdateFileProcessingNotification({
    notificationId,
    status,
    currentStage,
    source,
    stages,
    hasCaseId,
    startedAt,
    warnings,
    error,
    progress: metadata.progress,
    metadataPatch: {
      source,
      ...(forceCompletedAt ? { completed_at: completedAt } : {}),
    },
  });

  return metadata;
}
