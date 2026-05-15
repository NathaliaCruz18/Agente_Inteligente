import { FILE_PROCESSING_WORKER_MESSAGES } from '../../../../../constants/messages/infrastructure/queues';
import { FILE_PROCESSING_STAGE_STATUSES, FILE_PROCESSING_STAGES } from '../../constants';
import type { ProcessingStage, StageStatus } from '../../constants';
import type { StageRecord } from '../../types';

export function buildInitialStages(hasCaseId: boolean): StageRecord[] {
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
}

export function updateStage(
  stages: StageRecord[],
  stage: ProcessingStage,
  status: StageStatus,
  extra?: Partial<StageRecord>,
): StageRecord[] {
  return stages.map((item) => {
    if (item.stage !== stage) return item;

    const now = new Date().toISOString();

    return {
      ...item,
      status,
      ...(status === FILE_PROCESSING_STAGE_STATUSES.PROCESSING && !item.started_at
        ? { started_at: now }
        : {}),
      ...(status === FILE_PROCESSING_STAGE_STATUSES.COMPLETED ||
      status === FILE_PROCESSING_STAGE_STATUSES.FAILED ||
      status === FILE_PROCESSING_STAGE_STATUSES.SKIPPED
        ? { completed_at: now }
        : {}),
      ...extra,
    };
  });
}
