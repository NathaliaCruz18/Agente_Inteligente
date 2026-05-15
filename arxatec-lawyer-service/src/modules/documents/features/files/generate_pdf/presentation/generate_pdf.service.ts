import path from 'path';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { buildUserFolderStoragePrefix } from '../../../../../../infrastructure';
import {
  FILE_PROCESSING_STAGES,
  FILE_PROCESSING_STATUSES,
  FILE_SOURCES,
} from '../../../../../../infrastructure/queues/file_processing/constants';
import type { FileProcessingStatus } from '../../../../../../infrastructure/queues/file_processing/constants';
import { AppError } from '../../../../../../utils';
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
import { generatePdfFromHtml } from '../../../../../../utils/file/pdf_generator';
import { putObjectBuffer } from '../../../../../../infrastructure/aws';
import { v4 as uuidv4 } from 'uuid';

const resolveOperationalModule = (module: ModuleFiles): PersistedModuleFiles => {
  if (module === MODULES_FILES.TRASH) {
    return MODULES_FILES.UNIT;
  }
  return module;
};

export const generatePdfService = async (
  html: string,
  fileName: string,
  userId: string,
  workspaceId: string,
  folderId?: string,
  module: ModuleFiles = MODULES_FILES.UNIT,
) => {
  const operationalModule = resolveOperationalModule(module);
  const mimeType = 'application/pdf';

  const styledHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body {
            font-family: Arial, sans-serif;
            font-size: 11pt;
            line-height: 1.5;
            color: #1a1a1a;
            margin: 0;
            padding: 0;
          }
          h1 { font-size: 22pt; font-weight: bold; margin-bottom: 15pt; }
          h2 { font-size: 18pt; font-weight: bold; margin-bottom: 12pt; }
          h3 { font-size: 14pt; font-weight: bold; margin-bottom: 10pt; }
          p { margin-bottom: 10pt; }
          ul, ol { margin-bottom: 10pt; padding-left: 20pt; }
          li { margin-bottom: 5pt; }
          table { border-collapse: collapse; width: 100%; margin-bottom: 15pt; }
          th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
          th { background-color: #f9f9f9; font-weight: bold; }
          blockquote { border-left: 4px solid #eee; padding-left: 15pt; margin-left: 0; font-style: italic; color: #666; }
          img { max-width: 100%; height: auto; }
        </style>
      </head>
      <body>
        ${html}
      </body>
    </html>
  `;

  const pdfBuffer = await generatePdfFromHtml(styledHtml);
  const fileSize = pdfBuffer.length;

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

  let finalName = fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`;
  let counter = 1;
  const ext = '.pdf';
  const nameWithoutExt = path.basename(finalName, ext);

  while (await findFileByName(workspaceId, finalName, folderId, operationalModule)) {
    finalName = `${nameWithoutExt} (${counter})${ext}`;
    counter++;
  }

  const uniqueId = uuidv4();
  const s3Key = `${keyPrefix}/${uniqueId}${ext}`;
  await putObjectBuffer(pdfBuffer, s3Key, mimeType);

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
