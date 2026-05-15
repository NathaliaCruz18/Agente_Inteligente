import type { PrismaInputJsonValue } from '../../../../infrastructure/prisma';
import { fileProcessingQueue } from '../../../../infrastructure/queues';
import {
  createFileProcessingNotification,
  updateFileProcessingNotification,
} from '../../../../infrastructure/queues/file_processing/core/repository';
import {
  FILE_PROCESSING_STAGE_STATUSES,
  FILE_PROCESSING_STAGES,
  FILE_PROCESSING_STATUSES,
  FILE_SOURCES,
  FILE_PROCESSING_QUEUE_JOB,
  FILE_PROCESSING_JOB_METADATA,
} from '../../../../infrastructure/queues/file_processing/constants';
import { FILE_PROCESSING_WORKER_MESSAGES } from '../../../../constants/messages/infrastructure/queues';
import type { FileSource } from '../../../../infrastructure/queues/file_processing/constants';
import type {
  FileProcessingJobData,
  ProcessingMetadata,
  StageRecord,
} from '../../../../infrastructure/queues/file_processing/types';
import type { PersistedModuleFiles } from '../../../../types/documents';

export interface BuildInitialProcessingMetadataParams {
  hasCaseId: boolean;
}

export interface EnqueueFileProcessingParams {
  fileId: string;
  fileKey: string;
  fileName: string;
  mimeType: string;
  workspaceId: string;
  userId: string;
  module: PersistedModuleFiles;
  caseId?: string;
  folderId?: string;
  source?: FileSource;
}

const buildInitialStages = (hasCaseId: boolean): StageRecord[] => {
  const now = new Date().toISOString();

  return [
    {
      stage: FILE_PROCESSING_STAGES.QUEUED,
      status: FILE_PROCESSING_STAGE_STATUSES.COMPLETED,
      completed_at: now,
      message: FILE_PROCESSING_WORKER_MESSAGES.QUEUED_MESSAGE,
    },
    {
      stage: FILE_PROCESSING_STAGES.TRANSCRIPTION,
      status: FILE_PROCESSING_STAGE_STATUSES.PENDING,
    },
    {
      stage: FILE_PROCESSING_STAGES.EMBEDDING,
      status: FILE_PROCESSING_STAGE_STATUSES.PENDING,
    },
    {
      stage: FILE_PROCESSING_STAGES.ENTITIES,
      status: hasCaseId
        ? FILE_PROCESSING_STAGE_STATUSES.PENDING
        : FILE_PROCESSING_STAGE_STATUSES.SKIPPED,
    },
    {
      stage: FILE_PROCESSING_STAGES.TIMELINE,
      status: hasCaseId
        ? FILE_PROCESSING_STAGE_STATUSES.PENDING
        : FILE_PROCESSING_STAGE_STATUSES.SKIPPED,
    },
    {
      stage: FILE_PROCESSING_STAGES.SYNC,
      status: FILE_PROCESSING_STAGE_STATUSES.PENDING,
    },
  ];
};

export const buildInitialProcessingMetadata = ({
  hasCaseId,
}: BuildInitialProcessingMetadataParams): ProcessingMetadata => {
  const now = new Date().toISOString();

  return {
    current_stage: FILE_PROCESSING_STAGES.QUEUED,
    progress: 0,
    started_at: now,
    warnings: [],
    error: null,
    stages: buildInitialStages(hasCaseId),
  };
};

export const toProcessingMetadataJson = (metadata: ProcessingMetadata): PrismaInputJsonValue => {
  return metadata as unknown as PrismaInputJsonValue;
};

export const enqueueFileProcessing = async ({
  fileId,
  fileKey,
  fileName,
  mimeType,
  workspaceId,
  userId,
  module,
  caseId,
  folderId,
  source = FILE_SOURCES.LOCAL,
}: EnqueueFileProcessingParams): Promise<{ notificationId: string }> => {
  const notificationId = await createFileProcessingNotification({
    userId,
    workspaceId,
    fileId,
    fileName,
    source,
  });

  const jobData: FileProcessingJobData = {
    fileId,
    fileKey,
    fileName,
    mimeType,
    workspaceId,
    userId,
    caseId,
    folderId,
    module,
    source,
    notificationId,
  };

  try {
    await fileProcessingQueue.add(FILE_PROCESSING_QUEUE_JOB.PROCESS_FILE, jobData, {
      jobId: `${FILE_PROCESSING_QUEUE_JOB.PROCESS_FILE}-${fileId}`,
    });

    return { notificationId };
  } catch (error) {
    try {
      await updateFileProcessingNotification({
        notificationId,
        status: FILE_PROCESSING_STATUSES.FAILED,
        metadataPatch: {
          reason: FILE_PROCESSING_JOB_METADATA.ENQUEUE_FAILED_REASON,
          stage: FILE_PROCESSING_JOB_METADATA.QUEUE_STAGE,
          message:
            error instanceof Error
              ? error.message
              : FILE_PROCESSING_JOB_METADATA.UNKNOWN_ERROR_MESSAGE,
        },
      });
    } catch {
      // best-effort
    }

    throw error;
  }
};
