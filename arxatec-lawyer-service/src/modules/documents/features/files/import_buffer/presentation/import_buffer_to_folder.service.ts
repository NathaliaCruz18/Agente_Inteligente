import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import {
  DOCUMENTS_FOLDERS_MESSAGES,
  HttpStatusCodes,
  PLANS_MIDDLEWARE_MESSAGES,
} from '../../../../../../constants';
import {
  buildUserFolderStoragePrefix,
  fromPrismaModuleFile,
  putObjectBuffer,
} from '../../../../../../infrastructure';
import {
  FILE_PROCESSING_STAGES,
  FILE_PROCESSING_STATUSES,
} from '../../../../../../infrastructure/queues/file_processing/constants';
import type {
  FileProcessingStatus,
  FileSource,
} from '../../../../../../infrastructure/queues/file_processing/constants';
import {
  AppError,
  normalizeFilenameEncoding,
  resolveMimeTypeForFile,
} from '../../../../../../utils';
import {
  buildInitialProcessingMetadata,
  enqueueFileProcessing,
  toProcessingMetadataJson,
} from '../../../../shared/domain/file_processing.helper';
import {
  createFile,
  createFileFolder,
  findFileByName,
  getWorkspaceStorage,
  incrementWorkspaceStorage,
  resolveCaseIdForFolder,
  updateFile,
} from '../../upload/data/upload.repository';
import { findFolderForCopy } from '../../copy/data/copy.repository';
import { assertStorageLimit } from '../../../../../../utils/plan_policy';

export type ImportBufferResult = {
  id: string;
  name: string;
  processing_status: FileProcessingStatus;
};

function ensureFilenameWithExtension(fileName: string, contentType: string): string {
  if (path.extname(fileName)) return fileName;

  const lower = contentType.toLowerCase();

  if (lower.includes('pdf')) return `${fileName}.pdf`;

  if (
    lower.includes('spreadsheetml') ||
    lower.includes('ms-excel') ||
    lower.includes('spreadsheet')
  ) {
    return `${fileName}.xlsx`;
  }

  if (lower.includes('presentationml') || lower.includes('powerpoint')) {
    return `${fileName}.pptx`;
  }

  if (lower.includes('wordprocessingml') || lower.includes('msword')) {
    return `${fileName}.docx`;
  }

  return fileName;
}

/**
 * Uploads a buffer to the bucket and registers the file for async processing.
 * Used for Google Drive / OneDrive imports.
 */
export async function importBufferToWorkspaceFolder(params: {
  userId: string;
  workspaceId: string;
  targetFolderId: string;
  buffer: Buffer;
  sourceFileName: string;
  mimeType: string;
  source: Exclude<FileSource, typeof import('../../../../../../infrastructure/queues/file_processing/constants').FILE_SOURCES.LOCAL>;
}): Promise<ImportBufferResult> {
  const {
    userId,
    workspaceId,
    targetFolderId,
    buffer,
    sourceFileName,
    mimeType,
    source,
  } = params;

  const folder = await findFolderForCopy(targetFolderId, workspaceId);

  if (!folder) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.FOLDER_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  if (folder.workspace_id !== workspaceId) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.FOLDER_FORBIDDEN_ERROR,
      HttpStatusCodes.UNAUTHORIZED.code,
    );
  }

  const targetModule = fromPrismaModuleFile(folder.module);
  const caseId = await resolveCaseIdForFolder(targetFolderId, workspaceId);

  const workspaceStorage = await getWorkspaceStorage(workspaceId);

  if (!workspaceStorage?.subscription?.plan) {
    throw new AppError(
      PLANS_MIDDLEWARE_MESSAGES.SUBSCRIPTION_NOT_FOUND_ERROR,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  assertStorageLimit({
    currentStorageBytes: BigInt(workspaceStorage.storage_used),
    incomingBytes: BigInt(buffer.length),
    storageLimitBytes: BigInt(workspaceStorage.subscription.plan.storage_limit),
  });

  let resolvedMime = resolveMimeTypeForFile(sourceFileName, mimeType);
  const baseName = normalizeFilenameEncoding(
    ensureFilenameWithExtension(sourceFileName, resolvedMime),
  );
  resolvedMime = resolveMimeTypeForFile(baseName, resolvedMime);

  let finalName = baseName;
  let counter = 1;
  const ext = path.extname(finalName);
  const nameWithoutExt = path.basename(finalName, ext);

  while (await findFileByName(workspaceId, finalName, targetFolderId, targetModule)) {
    finalName = `${nameWithoutExt} (${counter})${ext}`;
    counter++;
  }

  const extension = path.extname(finalName);
  const newObjectName = `${uuidv4()}${extension || ''}`;
  const pathPrefix = buildUserFolderStoragePrefix(userId, targetModule, targetFolderId);
  const destinationKey = `${pathPrefix}/${newObjectName}`;

  await putObjectBuffer(buffer, destinationKey, resolvedMime);

  const initialProcessingMetadata = buildInitialProcessingMetadata({
    hasCaseId: Boolean(caseId),
  });

  const fileCreated = await createFile({
    name: finalName,
    workspaceId,
    mimeType: resolvedMime,
    size: buffer.length,
    key: destinationKey,
    module: targetModule,
    caseId,
    processing_status: FILE_PROCESSING_STATUSES.QUEUED,
    processing_metadata: toProcessingMetadataJson(initialProcessingMetadata),
  });

  await createFileFolder(fileCreated.id, targetFolderId);
  await incrementWorkspaceStorage(workspaceId, buffer.length);

  let processingStatus: FileProcessingStatus = FILE_PROCESSING_STATUSES.QUEUED;
  
  try {
    await enqueueFileProcessing({
      fileId: fileCreated.id,
      fileKey: destinationKey,
      fileName: finalName,
      mimeType: resolvedMime,
      workspaceId,
      userId,
      caseId,
      folderId: targetFolderId,
      module: targetModule,
      source,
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
        warnings: [
          ...(initialProcessingMetadata.warnings ?? []),
          DOCUMENTS_FOLDERS_MESSAGES.FILE_IMPORTED_PROCESSING_ENQUEUE_FAILED_WARNING,
        ],
      }),
    });
  }

  return {
    id: fileCreated.id,
    name: fileCreated.name,
    processing_status: processingStatus,
  };
}