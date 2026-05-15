import path from 'path';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { buildUserFolderStoragePrefix } from '../../../../../../infrastructure';
import {
  FILE_PROCESSING_STAGES,
  FILE_PROCESSING_STATUSES,
  FILE_SOURCES,
} from '../../../../../../infrastructure/queues/file_processing/constants';
import type { FileProcessingStatus } from '../../../../../../infrastructure/queues/file_processing/constants';
import { AppError, cleanExtractedText } from '../../../../../../utils';
import {
  buildInitialProcessingMetadata,
  enqueueFileProcessing,
  toProcessingMetadataJson,
} from '../../../../shared/domain/file_processing.helper';
import {
  createFile,
  createFileFolder,
  findFolderById,
  findFileByName,
  getWorkspaceStorage,
  incrementWorkspaceStorage,
  resolveCaseIdForFolder,
  updateFile,
} from '../../upload/data/upload.repository';
import {
  MODULES_FILES,
  type ModuleFiles,
  type PersistedModuleFiles,
} from '../../../../../../types/documents';
import { generateWordFromHtml } from '../../../../../../utils/file/word_generator';
import { putObjectBuffer } from '../../../../../../infrastructure/aws';
import { saveTranscription } from '../../../../shared/data/transcription.repository';
import { v4 as uuidv4 } from 'uuid';

const resolveOperationalModule = (module: ModuleFiles): PersistedModuleFiles => {
  if (module === MODULES_FILES.TRASH) {
    return MODULES_FILES.UNIT;
  }
  return module;
};

export const generateWordService = async (
  html: string,
  fileName: string,
  userId: string,
  workspaceId: string,
  folderId?: string,
  module: ModuleFiles = MODULES_FILES.UNIT,
) => {
  const operationalModule = resolveOperationalModule(module);
  const mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

  const styledHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Calibri', 'Arial', sans-serif; font-size: 11pt; }
          h1 { font-size: 18pt; font-weight: bold; }
          h2 { font-size: 14pt; font-weight: bold; }
          p { margin-bottom: 10pt; }
        </style>
      </head>
      <body>
        ${html}
      </body>
    </html>
  `;

  const wordBuffer = await generateWordFromHtml(styledHtml);
  const fileSize = wordBuffer.length;

  let caseId: string | undefined;
  let keyPrefix = buildUserFolderStoragePrefix(userId, operationalModule);

  if (folderId) {
    const folder = await findFolderById(folderId, workspaceId);
    if (!folder) {
      throw new AppError(
        DOCUMENTS_FOLDERS_MESSAGES.FOLDER_NOT_FOUND_ERROR,
        HttpStatusCodes.NOT_FOUND.code,
      );
    }
    caseId = folder.cases_id ?? (await resolveCaseIdForFolder(folderId, workspaceId));
    keyPrefix = buildUserFolderStoragePrefix(userId, operationalModule, folderId);
  }

  const workspaceStorage = await getWorkspaceStorage(workspaceId);
  if (workspaceStorage) {
    const currentUsed = BigInt(workspaceStorage.storage_used);
    const limit = BigInt(workspaceStorage.storage_limit);
    if (currentUsed + BigInt(fileSize) > limit) {
      throw new AppError(
        DOCUMENTS_FOLDERS_MESSAGES.STORAGE_QUOTA_EXCEEDED_ERROR,
        HttpStatusCodes.BAD_REQUEST.code,
      );
    }
  }

  let finalName = fileName.endsWith('.docx') ? fileName : `${fileName}.docx`;
  let counter = 1;
  const ext = '.docx';
  const nameWithoutExt = path.basename(finalName, ext);

  while (await findFileByName(workspaceId, finalName, folderId, operationalModule)) {
    finalName = `${nameWithoutExt} (${counter})${ext}`;
    counter++;
  }

  const uniqueId = uuidv4();
  const s3Key = `${keyPrefix}/${uniqueId}${ext}`;
  await putObjectBuffer(wordBuffer, s3Key, mimeType);

  const initialProcessingMetadata = buildInitialProcessingMetadata({
    hasCaseId: Boolean(caseId),
  });

  const fileCreated = await createFile({
    name: finalName,
    workspaceId,
    mimeType,
    size: fileSize,
    key: s3Key,
    module: operationalModule,
    caseId,
    processing_status: FILE_PROCESSING_STATUSES.QUEUED,
    processing_metadata: toProcessingMetadataJson(initialProcessingMetadata),
  });

  if (folderId) {
    await createFileFolder(fileCreated.id, folderId);
  }

  await incrementWorkspaceStorage(workspaceId, fileSize);

  const plainText = cleanExtractedText(html.replace(/<[^>]*>?/gm, ' '));
  if (plainText) {
    await saveTranscription(fileCreated.id, plainText);
  }

  let processingStatus: FileProcessingStatus = FILE_PROCESSING_STATUSES.QUEUED;
  try {
    await enqueueFileProcessing({
      fileId: fileCreated.id,
      fileKey: s3Key,
      fileName: finalName,
      mimeType,
      workspaceId,
      userId,
      caseId,
      folderId,
      module: operationalModule,
      source: FILE_SOURCES.LOCAL,
    });
  } catch (error) {
    processingStatus = FILE_PROCESSING_STATUSES.FAILED;
    await updateFile(fileCreated.id, {
      processing_status: FILE_PROCESSING_STATUSES.FAILED,
      processing_metadata: toProcessingMetadataJson({
        ...initialProcessingMetadata,
        current_stage: FILE_PROCESSING_STAGES.QUEUED,
        error:
          error instanceof Error
            ? error.message
            : DOCUMENTS_FOLDERS_MESSAGES.UNKNOWN_PROCESSING_ERROR,
      }),
    });
  }

  return {
    id: fileCreated.id,
    name: finalName,
    processing_status: processingStatus,
  };
};
