import {
  CASES_MANAGE_MESSAGES,
  CASES_SHARED_MESSAGES,
  DOCUMENTS_FOLDERS_MESSAGES,
  HttpStatusCodes,
} from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { logger } from '../../../../../../config';
import { deleteFile as deleteFileFromS3 } from '../../../../../../infrastructure/aws';
import { axiosAssistantInstance } from '../../../../../../interceptors';
import { isAxiosError } from 'axios';
import {
  deleteCaseRecordsAndDocumentTree,
  findCase,
  findFileAssetsForCaseDeletion,
  findFilesForCaseDeletion,
} from '../data/delete.repository';

function toPositiveSizeBigInt(size: number | null): bigint {
  return size && size > 0 ? BigInt(size) : BigInt(0);
}

async function deleteS3ObjectOrFail(key: string): Promise<void> {
  if (key.length === 0) return;

  try {
    await deleteFileFromS3(key);
  } catch (error) {
    logger.error({ error, key }, 'Error deleting case S3 object');
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.FILE_FAILED_TO_DELETE_ERROR,
      HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
    );
  }
}

export async function deleteService(id: string, userId: string, workspaceId: string): Promise<void> {
  const caseData = await findCase(id, workspaceId);

  if (!caseData) {
    throw new AppError(CASES_SHARED_MESSAGES.CASE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  if (caseData.created_by_user_id !== userId) {
    throw new AppError(
      CASES_MANAGE_MESSAGES.NO_PERMISSIONS_TO_DELETE_CASE,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  const files = await findFilesForCaseDeletion(id, workspaceId);
  const fileIds = files.map((file) => file.id);
  const assets = await findFileAssetsForCaseDeletion(fileIds, workspaceId);

  for (const file of files) {
    await deleteS3ObjectOrFail(file.key);
  }

  for (const asset of assets) {
    await deleteS3ObjectOrFail(asset.key);
  }

  const fileStorageToRelease = files.reduce(
    (total, file) => total + toPositiveSizeBigInt(file.size),
    BigInt(0),
  );

  const assetStorageToRelease = assets.reduce(
    (total, asset) => total + toPositiveSizeBigInt(asset.size),
    BigInt(0),
  );

  const storageToRelease = fileStorageToRelease + assetStorageToRelease;

  await deleteCaseRecordsAndDocumentTree(id, workspaceId, fileIds, storageToRelease);

  for (const file of files) {
    try {
      await axiosAssistantInstance.delete('/files', {
        data: {
          file_id: file.id,
          workspace_id: workspaceId,
        },
      });
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) {
        continue;
      }

      logger.warn({ error, file_id: file.id }, 'Error deleting case file from assistant index');
    }
  }
}