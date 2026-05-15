import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { fromPrismaModuleFile } from '../../../../../../infrastructure';
import { AppError, normalizeFilenameEncoding } from '../../../../../../utils';
import type { ModuleFiles } from '../../../../../../types';
import {
  createFolderRecordForCopy,
  findFolderForCopy,
  folderNameExistsUnderParent,
} from '../../../files/copy/data/copy.repository';
import { importBufferToWorkspaceFolder } from '../../../files/import_buffer/presentation/import_buffer_to_folder.service';
import { downloadGoogleDriveFileBuffer } from '../../download_file/presentation/download_file.service';
import { getFileService } from '../../get_file/presentation/get_file.service';
import { listFilesService } from '../../list_files/presentation/list_files.service';
import { GOOGLE_FOLDER_MIME } from '../../shared/constants';

export type ImportGoogleDriveResult = { id: string; name: string }[];

const MAX_FILES_PER_IMPORT_TREE = 300;

async function uniqueChildFolderName(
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

function assertFileBudget(counters: { files: number }): void {
  if (counters.files >= MAX_FILES_PER_IMPORT_TREE) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.CLOUD_IMPORT_MAX_FILES_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }
}

async function importGoogleDriveFolderBranch(
  userId: string,
  workspaceId: string,
  driveFolderId: string,
  workspaceParentId: string,
  googleAccountId: string | undefined,
  targetModule: ModuleFiles,
  destCasesId: string | null,
  results: ImportGoogleDriveResult,
  counters: { files: number },
): Promise<void> {
  let pageToken: string | undefined;
  do {
    const page = await listFilesService(userId, workspaceId, {
      folder_id: driveFolderId,
      page_token: pageToken,
      google_account_id: googleAccountId,
    });

    for (const item of page.files) {
      if (item.mimeType === GOOGLE_FOLDER_MIME) {
        const subName = await uniqueChildFolderName(workspaceId, workspaceParentId, item.name);
        const subFolder = await createFolderRecordForCopy(
          subName,
          workspaceId,
          workspaceParentId,
          targetModule,
          destCasesId,
        );
        await importGoogleDriveFolderBranch(
          userId,
          workspaceId,
          item.id,
          subFolder.id,
          googleAccountId,
          targetModule,
          destCasesId,
          results,
          counters,
        );
      } else {
        assertFileBudget(counters);
        const { buffer, contentType, fileName } = await downloadGoogleDriveFileBuffer(
          userId,
          workspaceId,
          item.id,
          googleAccountId,
        );
        const created = await importBufferToWorkspaceFolder({
          userId,
          workspaceId,
          targetFolderId: workspaceParentId,
          buffer,
          sourceFileName: fileName,
          mimeType: contentType,
          source: 'google_drive',
        });
        results.push(created);
        counters.files += 1;
      }
    }

    pageToken = page.nextPageToken;
  } while (pageToken);
}

export const importGoogleDriveFilesToWorkspaceService = async (
  userId: string,
  workspaceId: string,
  fileIds: string[],
  folderIds: string[],
  targetFolderId: string,
  googleAccountId: string | undefined,
): Promise<ImportGoogleDriveResult> => {
  const targetFolder = await findFolderForCopy(targetFolderId, workspaceId);
  if (!targetFolder) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.FOLDER_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  const targetModule = fromPrismaModuleFile(targetFolder.module);
  const destCasesId = targetFolder.cases_id ?? null;

  const uniqueFileIds = [...new Set(fileIds)];
  const uniqueFolderIds = [...new Set(folderIds)];
  const results: ImportGoogleDriveResult = [];
  const counters = { files: 0 };

  for (const fileId of uniqueFileIds) {
    assertFileBudget(counters);
    const { buffer, contentType, fileName } = await downloadGoogleDriveFileBuffer(
      userId,
      workspaceId,
      fileId,
      googleAccountId,
    );
    const created = await importBufferToWorkspaceFolder({
      userId,
      workspaceId,
      targetFolderId,
      buffer,
      sourceFileName: fileName,
      mimeType: contentType,
      source: 'google_drive',
    });
    results.push(created);
    counters.files += 1;
  }

  for (const driveFolderId of uniqueFolderIds) {
    const meta = await getFileService(userId, workspaceId, driveFolderId, googleAccountId);
    if (meta.mimeType !== GOOGLE_FOLDER_MIME) {
      throw new AppError(
        DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_FOLDER_NOT_FILE_ERROR,
        HttpStatusCodes.BAD_REQUEST.code,
      );
    }
    const subName = await uniqueChildFolderName(workspaceId, targetFolderId, meta.name);
    const subFolder = await createFolderRecordForCopy(
      subName,
      workspaceId,
      targetFolderId,
      targetModule,
      destCasesId,
    );
    await importGoogleDriveFolderBranch(
      userId,
      workspaceId,
      driveFolderId,
      subFolder.id,
      googleAccountId,
      targetModule,
      destCasesId,
      results,
      counters,
    );
  }

  return results;
};
