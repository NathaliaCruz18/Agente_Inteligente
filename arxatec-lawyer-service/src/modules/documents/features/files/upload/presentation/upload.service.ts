import type { Express } from 'express';
import path from 'path';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes, PLANS_MIDDLEWARE_MESSAGES } from '../../../../../../constants';
import { buildUserFolderStoragePrefix, uploadFile } from '../../../../../../infrastructure';
import {
  FILE_PROCESSING_STAGES,
  FILE_PROCESSING_STATUSES,
  FILE_SOURCES,
} from '../../../../../../infrastructure/queues/file_processing/constants';
import type { FileProcessingStatus } from '../../../../../../infrastructure/queues/file_processing/constants';
import { AppError, normalizeFilenameEncoding } from '../../../../../../utils';
import {
  buildInitialProcessingMetadata,
  enqueueFileProcessing,
  toProcessingMetadataJson,
} from '../../../../shared/domain/file_processing.helper';
import {
  createFile,
  createFileFolder,
  findFolderById,
  findFileById,
  findFileByName,
  getWorkspaceStorage,
  incrementWorkspaceStorage,
  resolveCaseIdForFolder,
  updateFile,
} from '../data/upload.repository';
import { createFileAsset } from '../../../file_assets/upload/data/upload.repository';
import {
  MODULES_FILES,
  type ModuleFiles,
  type PersistedModuleFiles,
} from '../../../../../../types/documents';
import { assertStorageLimit } from '../../../../../../utils/plan_policy';
const resolveOperationalModule = (module: ModuleFiles): PersistedModuleFiles => {
  if (module === MODULES_FILES.TRASH) {
    return MODULES_FILES.UNIT;
  }

  return module;
};

export const uploadService = async (
  file: Express.Multer.File,
  userId: string,
  workspaceId: string,
  folderId?: string,
  module: ModuleFiles = MODULES_FILES.UNIT,
  isReplacement?: boolean,
  fileId?: string,
) => {
  const operationalModule = resolveOperationalModule(module);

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

    if (folder.workspace_id !== workspaceId) {
      throw new AppError(
        DOCUMENTS_FOLDERS_MESSAGES.FOLDER_FORBIDDEN_ERROR,
        HttpStatusCodes.UNAUTHORIZED.code,
      );
    }

    caseId = folder.cases_id ?? (await resolveCaseIdForFolder(folderId, workspaceId));

    keyPrefix = buildUserFolderStoragePrefix(userId, operationalModule, folderId);
  }

  let finalName = normalizeFilenameEncoding(file.originalname);

  let existingFileToReplace: Awaited<ReturnType<typeof findFileById>> | null = null;

  if (isReplacement) {
    existingFileToReplace = fileId
      ? await findFileById(fileId, workspaceId)
      : await findFileByName(workspaceId, finalName, folderId, operationalModule);

    if (!existingFileToReplace) {
      throw new AppError(
        DOCUMENTS_FOLDERS_MESSAGES.FILE_NOT_FOUND_ERROR,
        HttpStatusCodes.NOT_FOUND.code,
      );
    }

    if (existingFileToReplace.cases_id) {
      caseId = existingFileToReplace.cases_id;
    }
  }

  const storageDelta =
    isReplacement && existingFileToReplace
      ? file.size - Number(existingFileToReplace.size ?? 0)
      : file.size;

  if (storageDelta > 0) {
    const workspaceStorage = await getWorkspaceStorage(workspaceId);

    if (!workspaceStorage?.subscription?.plan) {
      throw new AppError(
        PLANS_MIDDLEWARE_MESSAGES.SUBSCRIPTION_NOT_FOUND_ERROR,
        HttpStatusCodes.FORBIDDEN.code,
      );
    }

    assertStorageLimit({
      currentStorageBytes: BigInt(workspaceStorage.storage_used),
      incomingBytes: BigInt(storageDelta),
      storageLimitBytes: BigInt(workspaceStorage.subscription.plan.storage_limit),
    });
  }

  if (!isReplacement) {
    let counter = 1;
    const ext = path.extname(finalName);
    const nameWithoutExt = path.basename(finalName, ext);

    while (await findFileByName(workspaceId, finalName, folderId, operationalModule)) {
      finalName = `${nameWithoutExt} (${counter})${ext}`;
      counter++;
    }
  }

  const uploadedFile = await uploadFile(file, keyPrefix);
  const initialProcessingMetadata = buildInitialProcessingMetadata({
    hasCaseId: Boolean(caseId),
  });

  let fileCreated;

  if (isReplacement && existingFileToReplace) {
    await createFileAsset(
      existingFileToReplace.id,
      workspaceId,
      '',
      existingFileToReplace.key,
      existingFileToReplace.name,
      Number(existingFileToReplace.size ?? 0),
      existingFileToReplace.mime_type ?? '',
    );

    fileCreated = await updateFile(existingFileToReplace.id, {
      key: uploadedFile.key,
      size: file.size,
      mime_type: file.mimetype,
      name: finalName,
      processing_status: FILE_PROCESSING_STATUSES.QUEUED,
      processing_metadata: toProcessingMetadataJson(initialProcessingMetadata),
    });
  } else {
    fileCreated = await createFile({
      name: finalName,
      workspaceId,
      mimeType: file.mimetype,
      size: file.size,
      key: uploadedFile.key,
      module: operationalModule,
      caseId,
      processing_status: FILE_PROCESSING_STATUSES.QUEUED,
      processing_metadata: toProcessingMetadataJson(initialProcessingMetadata),
    });

    if (folderId) {
      await createFileFolder(fileCreated.id, folderId);
    }
  }

  if (storageDelta !== 0) {
    await incrementWorkspaceStorage(workspaceId, storageDelta);
  }

  let processingStatus: FileProcessingStatus = FILE_PROCESSING_STATUSES.QUEUED;

  try {
    await enqueueFileProcessing({
      fileId: fileCreated.id,
      fileKey: uploadedFile.key,
      fileName: finalName,
      mimeType: file.mimetype,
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
        warnings: [
          ...(initialProcessingMetadata.warnings ?? []),
          DOCUMENTS_FOLDERS_MESSAGES.FILE_PROCESSING_ENQUEUE_FAILED_WARNING,
        ],
      }),
    });
  }

  return {
    id: fileCreated.id,
    name: finalName,
    processing_status: processingStatus,
  };
};
