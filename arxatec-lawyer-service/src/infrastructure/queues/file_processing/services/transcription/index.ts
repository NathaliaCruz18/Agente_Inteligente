import { getFileStream } from '../../../../aws';
import { extractTextFromBuffer } from '../../../../../modules/documents/shared/domain/text_extractor.service';
import { saveTranscription } from '../../../../../modules/documents/shared/data/transcription.repository';
import { FILE_PROCESSING_WORKER_MESSAGES } from '../../../../../constants/messages/infrastructure/queues';
import { FILE_PROCESSING_STAGE_STATUSES, FILE_PROCESSING_STAGES } from '../../constants';
import { isAssistantIngestTextDocument, streamToBuffer, updateStage } from '../../helpers';
import type { StageRecord } from '../../types';

interface HandleTranscriptionParams {
  fileId: string;
  fileKey: string;
  fileName: string;
  mimeType: string;
  stages: StageRecord[];
  warnings: string[];
}

interface HandleTranscriptionResult {
  stages: StageRecord[];
  warnings: string[];
}

export async function handleTranscriptionStage({
  fileId,
  fileKey,
  fileName,
  mimeType,
  stages,
  warnings,
}: HandleTranscriptionParams): Promise<HandleTranscriptionResult> {
  let nextStages = stages;
  const nextWarnings = [...warnings];

  if (!isAssistantIngestTextDocument(mimeType, fileName)) {
    nextStages = updateStage(
      nextStages,
      FILE_PROCESSING_STAGES.TRANSCRIPTION,
      FILE_PROCESSING_STAGE_STATUSES.SKIPPED,
      {
        message: FILE_PROCESSING_WORKER_MESSAGES.TRANSCRIPTION_SKIPPED_NON_TEXT_DOCUMENT,
      },
    );

    return {
      stages: nextStages,
      warnings: nextWarnings,
    };
  }

  try {
    const fileStream = await getFileStream(fileKey);
    const buffer = await streamToBuffer(fileStream);
    const extractedText = await extractTextFromBuffer(buffer, mimeType);

    if (extractedText) {
      await saveTranscription(fileId, extractedText);

      nextStages = updateStage(
        nextStages,
        FILE_PROCESSING_STAGES.TRANSCRIPTION,
        FILE_PROCESSING_STAGE_STATUSES.COMPLETED,
        {
          message: FILE_PROCESSING_WORKER_MESSAGES.TEXT_EXTRACTED_SUCCESSFULLY,
        },
      );
    } else {
      nextStages = updateStage(
        nextStages,
        FILE_PROCESSING_STAGES.TRANSCRIPTION,
        FILE_PROCESSING_STAGE_STATUSES.FAILED,
        {
          warning: FILE_PROCESSING_WORKER_MESSAGES.NO_EXTRACTABLE_TEXT_FOUND,
        },
      );

      nextWarnings.push(FILE_PROCESSING_WORKER_MESSAGES.NO_EXTRACTABLE_TEXT_WARNING);
    }
  } catch {
    nextStages = updateStage(
      nextStages,
      FILE_PROCESSING_STAGES.TRANSCRIPTION,
      FILE_PROCESSING_STAGE_STATUSES.FAILED,
      {
        warning: FILE_PROCESSING_WORKER_MESSAGES.TEXT_EXTRACTION_FAILED,
      },
    );

    nextWarnings.push(FILE_PROCESSING_WORKER_MESSAGES.TEXT_EXTRACTION_FAILED_WARNING);
  }

  return {
    stages: nextStages,
    warnings: nextWarnings,
  };
}
