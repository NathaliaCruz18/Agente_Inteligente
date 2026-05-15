import path from 'path';
import { v4 as uuidv4 } from 'uuid';

import {
  DOCUMENTS_FOLDERS_MESSAGES,
  HttpStatusCodes,
  PLANS_MIDDLEWARE_MESSAGES,
} from '../../../../../../constants';
import {
  buildUserFolderStoragePrefix,
  copyObjectInBucket,
  fromPrismaModuleFile,
} from '../../../../../../infrastructure';
import {
  AppError,
  normalizeFilenameEncoding,
  resolveMimeTypeForFile,
} from '../../../../../../utils';
import { assertStorageLimit } from '../../../../../../utils/plan_policy';
import {
  MODULES_FILES,
  type ModuleFiles,
  type PersistedModuleFiles,
} from '../../../../../../types';
import {
  createFile,
  createFileFolder,
  findFileByName,
  getWorkspaceStorage,
  incrementWorkspaceStorage,
  resolveCaseIdForFolder,
} from '../../upload/data/upload.repository';
import {
  createFolderRecordForCopy,
  findFileByIdForCopy,
  findFolderForCopy,
  findWorkspaceFolderForTreeCopy,
  folderNameExistsUnderParent,
  isFolderOrDescendantOf,
  listChildFoldersForTreeCopy,
  listFileIdsInFolderForCopy,
  sumFileSizesInFolderTree,
} from '../data/copy.repository';
import {
  findTranscriptionByFileId,
  saveTranscription,
} from '../../../../shared/data/transcription.repository';
import { logger } from '../../../../../../config';
import { axiosAssistantInstance } from '../../../../../../interceptors';

export type CopyFilesResult = { id: string; name: string }[];

type FileRowNonNull = NonNullable<Awaited<ReturnType<typeof findFileByIdForCopy>>>;

const resolveOperationalModule = (module: ModuleFiles): PersistedModuleFiles => {
  if (module === MODULES_FILES.TRASH) {
    return MODULES_FILES.UNIT;
  }

  return module;
};

async function resolveUniqueFolderNameForCopy(
  workspaceId: string,
  parentId: string,
  baseName: string,
): Promise<string> {
  let finalName = normalizeFilenameEncoding(baseName);
  const stem = finalName;
  let counter = 1;

  while (await folderNameExistsUnderParent(workspaceId, parentId, finalName)) {
    finalName = `${stem} (${counter})`;
    counter++;
  }

  return finalName;
}

async function copySingleFileIntoFolder(params: {
  userId: string;
  workspaceId: string;
  source: FileRowNonNull;
  targetFolderId: string;
  targetModule: PersistedModuleFiles;
  caseId: string | undefined;
}): Promise<{ id: string; name: string }> {
  const { userId, workspaceId, source, targetFolderId, targetModule, caseId } = params;

  const effectiveCaseId =
    caseId ?? (await resolveCaseIdForFolder(targetFolderId, workspaceId));

  const pathPrefix = buildUserFolderStoragePrefix(userId, targetModule, targetFolderId);

  let finalName = normalizeFilenameEncoding(source.name);
  let counter = 1;
  const ext = path.extname(finalName);
  const nameWithoutExt = path.basename(finalName, ext);

  while (await findFileByName(workspaceId, finalName, targetFolderId, targetModule)) {
    finalName = `${nameWithoutExt} (${counter})${ext}`;
    counter++;
  }

  const extension = path.extname(source.name);
  const newObjectName = `${uuidv4()}${extension || ''}`;
  const destinationKey = `${pathPrefix}/${newObjectName}`;

  await copyObjectInBucket(source.key, destinationKey);

  const resolvedMime = resolveMimeTypeForFile(
    source.name,
    source.mime_type ?? 'application/octet-stream',
  );

  const fileCreated = await createFile({
    name: finalName,
    workspaceId,
    mimeType: resolvedMime,
    size: source.size ?? 0,
    key: destinationKey,
    module: targetModule,
    caseId: effectiveCaseId,
  });

  await createFileFolder(fileCreated.id, targetFolderId);
  await incrementWorkspaceStorage(workspaceId, source.size ?? 0);

  const transcription = await findTranscriptionByFileId(source.id);

  if (transcription?.content) {
    try {
      await saveTranscription(fileCreated.id, transcription.content);
    } catch (error) {
      logger.error({
        err: error,
        sourceFileId: source.id,
        newFileId: fileCreated.id,
      });
    }
  }

  try {
    await axiosAssistantInstance.post('/files/ingest', {
      case_id: fileCreated.cases_id ?? null,
      workspace_id: workspaceId,
      file_id: fileCreated.id,
      folder_id: targetFolderId,
      file_name: fileCreated.name,
      mime_type: fileCreated.mime_type,
      file_key: destinationKey,
    });
  } catch (error) {
    logger.error({
      err: error,
      fileId: fileCreated.id,
    });
  }

  return { id: fileCreated.id, name: fileCreated.name };
}

async function copyWorkspaceFolderSubtree(
  userId: string,
  workspaceId: string,
  sourceFolderId: string,
  destParentFolderId: string,
  targetModule: PersistedModuleFiles,
  caseId: string | undefined,
  destCasesId: string | null,
  results: CopyFilesResult,
): Promise<void> {
  const sourceFolder = await findWorkspaceFolderForTreeCopy(sourceFolderId, workspaceId);

  if (!sourceFolder) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.FOLDER_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  const uniqueName = await resolveUniqueFolderNameForCopy(
    workspaceId,
    destParentFolderId,
    sourceFolder.name,
  );

  const createdFolder = await createFolderRecordForCopy(
    uniqueName,
    workspaceId,
    destParentFolderId,
    targetModule,
    destCasesId,
  );

  const fileRows = await listFileIdsInFolderForCopy(sourceFolderId, workspaceId);

  for (const row of fileRows) {
    const fileEntity = await findFileByIdForCopy(row.id, workspaceId);

    if (!fileEntity) continue;

    const copied = await copySingleFileIntoFolder({
      userId,
      workspaceId,
      source: fileEntity,
      targetFolderId: createdFolder.id,
      targetModule,
      caseId,
    });

    results.push(copied);
  }

  const children = await listChildFoldersForTreeCopy(sourceFolderId, workspaceId);

  for (const child of children) {
    await copyWorkspaceFolderSubtree(
      userId,
      workspaceId,
      child.id,
      createdFolder.id,
      targetModule,
      caseId,
      destCasesId,
      results,
    );
  }
}

export const copyFilesService = async (
  userId: string,
  workspaceId: string,
  fileIds: string[],
  folderIds: string[],
  targetFolderId: string,
): Promise<CopyFilesResult> => {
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

  const targetModule = resolveOperationalModule(fromPrismaModuleFile(folder.module));
  const caseId = folder.cases_id ?? undefined;
  const destCasesId = folder.cases_id ?? null;

  const uniqueFileIds = [...new Set(fileIds)];
  const uniqueFolderIds = [...new Set(folderIds)];

  for (const sourceFolderId of uniqueFolderIds) {
    const invalidTarget = await isFolderOrDescendantOf(
      workspaceId,
      sourceFolderId,
      targetFolderId,
    );

    if (invalidTarget) {
      throw new AppError(
        DOCUMENTS_FOLDERS_MESSAGES.FOLDER_COPY_INVALID_TARGET_ERROR,
        HttpStatusCodes.BAD_REQUEST.code,
      );
    }
  }

  const fileSources = await Promise.all(
    uniqueFileIds.map((fileId) => findFileByIdForCopy(fileId, workspaceId)),
  );

  const missingFile = fileSources.some((source) => source === null);

  if (missingFile) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.FILE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  for (const folderId of uniqueFolderIds) {
    const sourceFolder = await findWorkspaceFolderForTreeCopy(folderId, workspaceId);

    if (!sourceFolder) {
      throw new AppError(
        DOCUMENTS_FOLDERS_MESSAGES.FOLDER_NOT_FOUND_ERROR,
        HttpStatusCodes.NOT_FOUND.code,
      );
    }
  }

  const validSources = fileSources.filter(
    (source): source is FileRowNonNull => source !== null,
  );

  let totalExtraBytes = validSources.reduce(
    (sum, file) => sum + BigInt(file.size ?? 0),
    BigInt(0),
  );

  for (const folderId of uniqueFolderIds) {
    totalExtraBytes += await sumFileSizesInFolderTree(folderId, workspaceId);
  }

  const workspaceStorage = await getWorkspaceStorage(workspaceId);

  if (!workspaceStorage?.subscription?.plan) {
    throw new AppError(
      PLANS_MIDDLEWARE_MESSAGES.SUBSCRIPTION_NOT_FOUND_ERROR,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  assertStorageLimit({
    currentStorageBytes: BigInt(workspaceStorage.storage_used),
    incomingBytes: totalExtraBytes,
    storageLimitBytes: BigInt(workspaceStorage.subscription.plan.storage_limit),
  });

  const results: CopyFilesResult = [];

  for (const source of validSources) {
    const copied = await copySingleFileIntoFolder({
      userId,
      workspaceId,
      source,
      targetFolderId,
      targetModule,
      caseId,
    });

    results.push(copied);
  }

  for (const sourceFolderId of uniqueFolderIds) {
    await copyWorkspaceFolderSubtree(
      userId,
      workspaceId,
      sourceFolderId,
      targetFolderId,
      targetModule,
      caseId,
      destCasesId,
      results,
    );
  }

  return results;
};