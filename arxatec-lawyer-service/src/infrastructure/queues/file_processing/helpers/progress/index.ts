import { FILE_PROCESSING_STAGE_STATUSES, FILE_PROCESSING_STAGES } from '../../constants';
import type { ProcessingStage } from '../../constants';
import type { StageRecord } from '../../types';

const STAGE_WEIGHTS_WITH_CASE: Record<ProcessingStage, number> = {
  [FILE_PROCESSING_STAGES.QUEUED]: 0,
  [FILE_PROCESSING_STAGES.TRANSCRIPTION]: 15,
  [FILE_PROCESSING_STAGES.EMBEDDING]: 35,
  [FILE_PROCESSING_STAGES.ENTITIES]: 20,
  [FILE_PROCESSING_STAGES.TIMELINE]: 20,
  [FILE_PROCESSING_STAGES.SYNC]: 10,
};

const STAGE_WEIGHTS_WITHOUT_CASE: Record<ProcessingStage, number> = {
  [FILE_PROCESSING_STAGES.QUEUED]: 0,
  [FILE_PROCESSING_STAGES.TRANSCRIPTION]: 25,
  [FILE_PROCESSING_STAGES.EMBEDDING]: 55,
  [FILE_PROCESSING_STAGES.ENTITIES]: 0,
  [FILE_PROCESSING_STAGES.TIMELINE]: 0,
  [FILE_PROCESSING_STAGES.SYNC]: 20,
};

export function calculateProgress(stages: StageRecord[], hasCaseId: boolean): number {
  const weights = hasCaseId ? STAGE_WEIGHTS_WITH_CASE : STAGE_WEIGHTS_WITHOUT_CASE;

  let progress = 0;

  for (const stageRecord of stages) {
    const weight = weights[stageRecord.stage] ?? 0;

    if (
      stageRecord.status === FILE_PROCESSING_STAGE_STATUSES.COMPLETED ||
      stageRecord.status === FILE_PROCESSING_STAGE_STATUSES.FAILED ||
      stageRecord.status === FILE_PROCESSING_STAGE_STATUSES.SKIPPED
    ) {
      progress += weight;
    } else if (stageRecord.status === FILE_PROCESSING_STAGE_STATUSES.PROCESSING) {
      progress += weight * 0.5;
    }
  }

  return Math.min(Math.round(progress), 100);
}
