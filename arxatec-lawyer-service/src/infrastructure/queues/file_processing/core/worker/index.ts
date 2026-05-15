import { Job, Worker } from 'bullmq';
import { getBullMQConnectionOptions } from '../../../../../config/bullmq';
import { PLANS_MIDDLEWARE_MESSAGES } from '../../../../../constants';
import { FILE_PROCESSING_WORKER_MESSAGES } from '../../../../../constants/messages/infrastructure/queues';
import { buildInitialStages, updateStage } from '../../helpers';
import {
  handleAssistantIngestStage,
  handleTranscriptionStage,
  persistAndEmitFileProcessingStatus,
  persistProcessingProgress,
  recordFileProcessingAiUsage,
  safeUpdateFileProcessingNotification,
} from '../../services';
import {
  FILE_PROCESSING_QUEUE,
  FILE_PROCESSING_STAGE_STATUSES,
  FILE_PROCESSING_STAGES,
  FILE_PROCESSING_STATUSES,
  FILE_SOURCES,
} from '../../constants';
import type { FileProcessingStatus, ProcessingStage } from '../../constants';
import type { FileProcessingJobData } from '../../types';

const DEFAULT_ATTEMPTS = 3;

function toRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null
    ? (value as Record<string, unknown>)
    : undefined;
}

function readNumberProperty(value: unknown, key: string): number | undefined {
  const record = toRecord(value);
  if (!record || !(key in record)) return undefined;

  const property = record[key];
  return typeof property === 'number' ? property : undefined;
}

function readStringProperty(value: unknown, key: string): string | undefined {
  const record = toRecord(value);
  if (!record || !(key in record)) return undefined;

  const property = record[key];
  return typeof property === 'string' ? property : undefined;
}

function getNestedErrorDescription(error: unknown): string | undefined {
  const errorRecord = toRecord(error);
  const responseRecord = toRecord(errorRecord?.response);
  const dataRecord = toRecord(responseRecord?.data);

  return (
    readStringProperty(dataRecord, 'description') ??
    readStringProperty(dataRecord, 'message')
  );
}

function getErrorMessage(error: unknown): string {
  return (
    getNestedErrorDescription(error) ??
    readStringProperty(error, 'description') ??
    readStringProperty(error, 'message') ??
    (error instanceof Error ? error.message : undefined) ??
    FILE_PROCESSING_WORKER_MESSAGES.UNKNOWN_PROCESSING_ERROR
  );
}

function isNonRetryableProcessingError(error: unknown): boolean {
  const statusCode =
    readNumberProperty(error, 'statusCode') ??
    readNumberProperty(error, 'status') ??
    readNumberProperty(error, 'status_code') ??
    readNumberProperty(error, 'code');

  return statusCode === 401 || statusCode === 403;
}

function isAiCreditsLimitError(error: unknown): boolean {
  return (
    getErrorMessage(error) ===
    PLANS_MIDDLEWARE_MESSAGES.AI_CREDITS_LIMIT_REACHED_ERROR
  );
}

function appendWarning(warnings: string[], warning: string): string[] {
  if (warnings.includes(warning)) return warnings;
  return [...warnings, warning];
}

async function markAiCreditsLimitFailure(params: {
  fileId: string;
  workspaceId: string;
  fileName: string;
  source: FileProcessingJobData['source'];
  stages: ReturnType<typeof buildInitialStages>;
  hasCaseId: boolean;
  startedAt: string;
  warnings: string[];
  notificationId?: string;
  failedStage: ProcessingStage;
}): Promise<{ fileId: string; status: FileProcessingStatus }> {
  const {
    fileId,
    workspaceId,
    fileName,
    source = FILE_SOURCES.LOCAL,
    stages,
    hasCaseId,
    startedAt,
    notificationId,
    failedStage,
  } = params;

  let nextStages = updateStage(
    stages,
    failedStage,
    FILE_PROCESSING_STAGE_STATUSES.FAILED,
    {
      warning: PLANS_MIDDLEWARE_MESSAGES.AI_CREDITS_LIMIT_REACHED_ERROR,
    },
  );

  if (hasCaseId && failedStage === FILE_PROCESSING_STAGES.EMBEDDING) {
    nextStages = updateStage(
      nextStages,
      FILE_PROCESSING_STAGES.ENTITIES,
      FILE_PROCESSING_STAGE_STATUSES.SKIPPED,
      {
        warning: PLANS_MIDDLEWARE_MESSAGES.AI_CREDITS_LIMIT_REACHED_ERROR,
      },
    );

    nextStages = updateStage(
      nextStages,
      FILE_PROCESSING_STAGES.TIMELINE,
      FILE_PROCESSING_STAGE_STATUSES.SKIPPED,
      {
        warning: PLANS_MIDDLEWARE_MESSAGES.AI_CREDITS_LIMIT_REACHED_ERROR,
      },
    );
  }

  if (failedStage !== FILE_PROCESSING_STAGES.SYNC) {
    nextStages = updateStage(
      nextStages,
      FILE_PROCESSING_STAGES.SYNC,
      FILE_PROCESSING_STAGE_STATUSES.FAILED,
      {
        warning: PLANS_MIDDLEWARE_MESSAGES.AI_CREDITS_LIMIT_REACHED_ERROR,
      },
    );
  }

  const nextWarnings = appendWarning(
    params.warnings,
    PLANS_MIDDLEWARE_MESSAGES.AI_CREDITS_LIMIT_REACHED_ERROR,
  );

  await persistAndEmitFileProcessingStatus({
    fileId,
    workspaceId,
    fileName,
    status: FILE_PROCESSING_STATUSES.FAILED,
    currentStage: failedStage,
    source,
    stages: nextStages,
    hasCaseId,
    startedAt,
    warnings: nextWarnings,
    error: PLANS_MIDDLEWARE_MESSAGES.AI_CREDITS_LIMIT_REACHED_ERROR,
    notificationId,
    forceCompletedAt: true,
  });

  return {
    fileId,
    status: FILE_PROCESSING_STATUSES.FAILED,
  };
}

function resolveFailedStage(
  stages: ReturnType<typeof buildInitialStages>,
): ProcessingStage {
  return (
    stages.find(
      (item) => item.status === FILE_PROCESSING_STAGE_STATUSES.PROCESSING,
    )?.stage ?? FILE_PROCESSING_STAGES.EMBEDDING
  );
}

function markDependentStagesAsFailed(params: {
  stages: ReturnType<typeof buildInitialStages>;
  failedStage: ProcessingStage;
  hasCaseId: boolean;
}): ReturnType<typeof buildInitialStages> {
  const { failedStage, hasCaseId } = params;

  let nextStages = updateStage(
    params.stages,
    failedStage,
    FILE_PROCESSING_STAGE_STATUSES.FAILED,
    {
      warning:
        failedStage === FILE_PROCESSING_STAGES.SYNC
          ? FILE_PROCESSING_WORKER_MESSAGES.FINAL_SYNCHRONIZATION_FAILED
          : FILE_PROCESSING_WORKER_MESSAGES.ASSISTANT_INGESTION_FAILED,
    },
  );

  if (hasCaseId && failedStage === FILE_PROCESSING_STAGES.EMBEDDING) {
    nextStages = updateStage(
      nextStages,
      FILE_PROCESSING_STAGES.ENTITIES,
      FILE_PROCESSING_STAGE_STATUSES.FAILED,
      {
        warning:
          FILE_PROCESSING_WORKER_MESSAGES.ENTITIES_NOT_PROCESSED_DUE_TO_PREVIOUS_FAILURE,
      },
    );

    nextStages = updateStage(
      nextStages,
      FILE_PROCESSING_STAGES.TIMELINE,
      FILE_PROCESSING_STAGE_STATUSES.FAILED,
      {
        warning:
          FILE_PROCESSING_WORKER_MESSAGES.TIMELINE_NOT_PROCESSED_DUE_TO_PREVIOUS_FAILURE,
      },
    );
  }

  if (failedStage !== FILE_PROCESSING_STAGES.SYNC) {
    nextStages = updateStage(
      nextStages,
      FILE_PROCESSING_STAGES.SYNC,
      FILE_PROCESSING_STAGE_STATUSES.FAILED,
      {
        warning: FILE_PROCESSING_WORKER_MESSAGES.FINAL_SYNCHRONIZATION_FAILED,
      },
    );
  }

  return nextStages;
}

const processFile = async (
  job: Job<FileProcessingJobData>,
): Promise<{ fileId: string; status: FileProcessingStatus }> => {
  const {
    fileId,
    fileKey,
    fileName,
    mimeType,
    workspaceId,
    userId,
    caseId,
    folderId,
    notificationId,
    source = FILE_SOURCES.LOCAL,
  } = job.data;

  const hasCaseId = Boolean(caseId);
  const startedAt = new Date().toISOString();

  let stages = buildInitialStages(hasCaseId);
  let warnings: string[] = [];
  let aiUsageRecordingStarted = false;

  stages = updateStage(
    stages,
    FILE_PROCESSING_STAGES.TRANSCRIPTION,
    FILE_PROCESSING_STAGE_STATUSES.PROCESSING,
  );

  await persistAndEmitFileProcessingStatus({
    fileId,
    workspaceId,
    fileName,
    status: FILE_PROCESSING_STATUSES.PROCESSING,
    currentStage: FILE_PROCESSING_STAGES.TRANSCRIPTION,
    source,
    stages,
    hasCaseId,
    startedAt,
    warnings,
    notificationId,
  });

  const transcriptionResult = await handleTranscriptionStage({
    fileId,
    fileKey,
    fileName,
    mimeType,
    stages,
    warnings,
  });

  stages = transcriptionResult.stages;
  warnings = transcriptionResult.warnings;

  stages = updateStage(
    stages,
    FILE_PROCESSING_STAGES.EMBEDDING,
    FILE_PROCESSING_STAGE_STATUSES.PROCESSING,
  );

  await persistProcessingProgress({
    fileId,
    workspaceId,
    currentStage: FILE_PROCESSING_STAGES.EMBEDDING,
    source,
    stages,
    hasCaseId,
    startedAt,
    warnings,
  });

  await safeUpdateFileProcessingNotification({
    notificationId,
    status: FILE_PROCESSING_STATUSES.PROCESSING,
    currentStage: FILE_PROCESSING_STAGES.EMBEDDING,
    source,
    stages,
    hasCaseId,
    startedAt,
    warnings,
  });

  try {
    const assistantResult = await handleAssistantIngestStage({
      fileId,
      fileKey,
      fileName,
      mimeType,
      workspaceId,
      caseId,
      folderId,
      hasCaseId,
      stages,
      warnings,
    });

    stages = assistantResult.stages;
    warnings = assistantResult.warnings;

    aiUsageRecordingStarted = true;

    await recordFileProcessingAiUsage({
      workspaceId,
      userId,
      fileId,
      fileKey,
      usage: assistantResult.usage,
    });

    await persistProcessingProgress({
      fileId,
      workspaceId,
      currentStage: FILE_PROCESSING_STAGES.SYNC,
      source,
      stages,
      hasCaseId,
      startedAt,
      warnings,
    });

    await safeUpdateFileProcessingNotification({
      notificationId,
      status: FILE_PROCESSING_STATUSES.PROCESSING,
      currentStage: FILE_PROCESSING_STAGES.SYNC,
      source,
      stages,
      hasCaseId,
      startedAt,
      warnings,
    });

    stages = updateStage(
      stages,
      FILE_PROCESSING_STAGES.SYNC,
      FILE_PROCESSING_STAGE_STATUSES.COMPLETED,
      {
        message: FILE_PROCESSING_WORKER_MESSAGES.PROCESSING_SYNCED_SUCCESSFULLY,
      },
    );

    const hasFailedStages = stages.some(
      (item) => item.status === FILE_PROCESSING_STAGE_STATUSES.FAILED,
    );

    const finalStatus: FileProcessingStatus = hasFailedStages
      ? FILE_PROCESSING_STATUSES.PARTIALLY_COMPLETED
      : FILE_PROCESSING_STATUSES.COMPLETED;

    await persistAndEmitFileProcessingStatus({
      fileId,
      workspaceId,
      fileName,
      status: finalStatus,
      currentStage: FILE_PROCESSING_STAGES.SYNC,
      source,
      stages,
      hasCaseId,
      startedAt,
      warnings,
      notificationId,
      forceCompletedAt: true,
    });

    return {
      fileId,
      status: finalStatus,
    };
  } catch (error) {
    const failedStage = aiUsageRecordingStarted
      ? FILE_PROCESSING_STAGES.SYNC
      : resolveFailedStage(stages);

    if (isAiCreditsLimitError(error)) {
      return markAiCreditsLimitFailure({
        fileId,
        workspaceId,
        fileName,
        source,
        stages,
        hasCaseId,
        startedAt,
        warnings,
        notificationId,
        failedStage,
      });
    }

    const isLastAttempt =
      job.attemptsMade + 1 >= (job.opts.attempts ?? DEFAULT_ATTEMPTS);
    const isNonRetryableError = isNonRetryableProcessingError(error);

    if (!isLastAttempt && !isNonRetryableError) {
      throw error;
    }

    stages = markDependentStagesAsFailed({
      stages,
      failedStage,
      hasCaseId,
    });

    await persistAndEmitFileProcessingStatus({
      fileId,
      workspaceId,
      fileName,
      status: FILE_PROCESSING_STATUSES.FAILED,
      currentStage: failedStage,
      source,
      stages,
      hasCaseId,
      startedAt,
      warnings,
      error: getErrorMessage(error),
      notificationId,
      forceCompletedAt: true,
    });

    if (isNonRetryableError) {
      return {
        fileId,
        status: FILE_PROCESSING_STATUSES.FAILED,
      };
    }

    throw error;
  }
};

let worker: Worker<FileProcessingJobData> | null = null;

export const initFileProcessingWorker = (): Worker<FileProcessingJobData> => {
  if (worker) return worker;

  worker = new Worker<FileProcessingJobData>(
    FILE_PROCESSING_QUEUE.NAME,
    processFile,
    {
      connection: getBullMQConnectionOptions(),
      concurrency: 3,
    },
  );

  return worker;
};