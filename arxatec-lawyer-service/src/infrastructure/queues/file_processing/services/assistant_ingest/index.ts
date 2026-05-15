import { axiosAssistantInstance } from '../../../../../interceptors';
import { ASSISTANT_SYNC_TOKEN } from '../../../../../config';
import { FILE_PROCESSING_WORKER_MESSAGES } from '../../../../../constants/messages/infrastructure/queues';
import { assertWorkspaceAiCreditsAvailable } from '../../../../../utils/plan_policy';
import { FILE_PROCESSING_STAGE_STATUSES, FILE_PROCESSING_STAGES } from '../../constants';
import {
  buildAssistantIngestPayload,
  isAssistantIngestTextDocument,
  updateStage,
} from '../../helpers';
import type {
  AssistantBillableUsage,
  AssistantFileIngestHttpResponse,
  StageRecord,
} from '../../types';

interface HandleAssistantIngestParams {
  fileId: string;
  fileKey: string;
  fileName: string;
  mimeType: string;
  workspaceId: string;
  caseId?: string;
  folderId?: string;
  hasCaseId: boolean;
  stages: StageRecord[];
  warnings: string[];
}

interface HandleAssistantIngestResult {
  stages: StageRecord[];
  warnings: string[];
  usage: AssistantBillableUsage[];
}

export async function handleAssistantIngestStage({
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
}: HandleAssistantIngestParams): Promise<HandleAssistantIngestResult> {
  const isTextDocument = isAssistantIngestTextDocument(mimeType, fileName);

  if (!isTextDocument) {
    let nextStages = updateStage(
      stages,
      FILE_PROCESSING_STAGES.EMBEDDING,
      FILE_PROCESSING_STAGE_STATUSES.SKIPPED,
      {
        message: FILE_PROCESSING_WORKER_MESSAGES.ASSISTANT_INGEST_SKIPPED_NON_TEXT_DOCUMENT,
      },
    );

    nextStages = updateStage(
      nextStages,
      FILE_PROCESSING_STAGES.ENTITIES,
      FILE_PROCESSING_STAGE_STATUSES.SKIPPED,
      {
        message: FILE_PROCESSING_WORKER_MESSAGES.ENTITIES_SKIPPED_NON_TEXT_DOCUMENT,
      },
    );

    nextStages = updateStage(
      nextStages,
      FILE_PROCESSING_STAGES.TIMELINE,
      FILE_PROCESSING_STAGE_STATUSES.SKIPPED,
      {
        message: FILE_PROCESSING_WORKER_MESSAGES.TIMELINE_SKIPPED_NON_TEXT_DOCUMENT,
      },
    );

    nextStages = updateStage(
      nextStages,
      FILE_PROCESSING_STAGES.SYNC,
      FILE_PROCESSING_STAGE_STATUSES.PROCESSING,
    );

    return {
      stages: nextStages,
      warnings,
      usage: [],
    };
  }

  await assertWorkspaceAiCreditsAvailable(workspaceId);

  const ingestResponse = await axiosAssistantInstance.post<AssistantFileIngestHttpResponse>(
    '/files/ingest',
    buildAssistantIngestPayload({
      fileId,
      fileKey,
      fileName,
      mimeType,
      workspaceId,
      caseId,
      folderId,
    }),
    {
      headers: {
        'x-assistant-token': ASSISTANT_SYNC_TOKEN,
      },
      timeout: 120_000,
    },
  );

  const data = ingestResponse.data?.data;
  const usage = Array.isArray(data?.usage) ? data.usage : [];

  let nextStages = updateStage(
    stages,
    FILE_PROCESSING_STAGES.EMBEDDING,
    FILE_PROCESSING_STAGE_STATUSES.COMPLETED,
    {
      message: FILE_PROCESSING_WORKER_MESSAGES.ASSISTANT_INGESTION_COMPLETED,
    },
  );

  const nextWarnings = [...warnings];

  if (hasCaseId && isTextDocument) {
    if (data?.entities_sync_ok === true) {
      nextStages = updateStage(
        nextStages,
        FILE_PROCESSING_STAGES.ENTITIES,
        FILE_PROCESSING_STAGE_STATUSES.COMPLETED,
        {
          message: FILE_PROCESSING_WORKER_MESSAGES.ENTITIES_PROCESSED_SUCCESSFULLY,
        },
      );
    } else {
      nextStages = updateStage(
        nextStages,
        FILE_PROCESSING_STAGES.ENTITIES,
        FILE_PROCESSING_STAGE_STATUSES.FAILED,
        {
          warning: FILE_PROCESSING_WORKER_MESSAGES.ENTITY_DETECTION_FAILED,
        },
      );

      nextWarnings.push(FILE_PROCESSING_WORKER_MESSAGES.ENTITIES_IDENTIFICATION_FAILED_WARNING);
    }

    if (data?.timeline_sync_ok === true) {
      nextStages = updateStage(
        nextStages,
        FILE_PROCESSING_STAGES.TIMELINE,
        FILE_PROCESSING_STAGE_STATUSES.COMPLETED,
        {
          message: FILE_PROCESSING_WORKER_MESSAGES.TIMELINE_PROCESSED_SUCCESSFULLY,
        },
      );
    } else {
      nextStages = updateStage(
        nextStages,
        FILE_PROCESSING_STAGES.TIMELINE,
        FILE_PROCESSING_STAGE_STATUSES.FAILED,
        {
          warning: FILE_PROCESSING_WORKER_MESSAGES.TIMELINE_DETECTION_FAILED,
        },
      );

      nextWarnings.push(FILE_PROCESSING_WORKER_MESSAGES.TIMELINE_DETECTION_FAILED_WARNING);
    }
  }

  if (Array.isArray(data?.warnings) && data.warnings.length > 0) {
    nextWarnings.push(...data.warnings);
  }

  nextStages = updateStage(
    nextStages,
    FILE_PROCESSING_STAGES.SYNC,
    FILE_PROCESSING_STAGE_STATUSES.PROCESSING,
  );

  return {
    stages: nextStages,
    warnings: nextWarnings,
    usage,
  };
}
