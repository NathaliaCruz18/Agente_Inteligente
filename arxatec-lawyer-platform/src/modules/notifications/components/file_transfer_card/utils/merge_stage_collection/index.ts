import {
  PROCESSING_STAGE_ORDER,
  STAGE_STATUS,
  type ProcessingStage,
  type StageRecord,
} from "@/hooks/use_file_processing/types";

const STAGE_STATUS_PRIORITY: Record<StageRecord["status"], number> = {
  [STAGE_STATUS.PENDING]: 0,
  [STAGE_STATUS.PROCESSING]: 1,
  [STAGE_STATUS.COMPLETED]: 2,
  [STAGE_STATUS.SKIPPED]: 2,
  [STAGE_STATUS.FAILED]: 2,
};

export const mergeStageCollections = (
  primary: StageRecord[] = [],
  secondary: StageRecord[] = []
): StageRecord[] => {
  const stageMap = new Map<ProcessingStage, StageRecord>();

  for (const stage of secondary) {
    stageMap.set(stage.stage, stage);
  }

  for (const incoming of primary) {
    const current = stageMap.get(incoming.stage);

    if (!current) {
      stageMap.set(incoming.stage, incoming);
      continue;
    }

    const shouldReplace =
      STAGE_STATUS_PRIORITY[incoming.status] >=
      STAGE_STATUS_PRIORITY[current.status];

    if (shouldReplace) {
      stageMap.set(incoming.stage, {
        ...current,
        ...incoming,
      });
    }
  }

  return [...PROCESSING_STAGE_ORDER]
    .map((stage) => stageMap.get(stage))
    .filter((item): item is StageRecord => Boolean(item));
};
