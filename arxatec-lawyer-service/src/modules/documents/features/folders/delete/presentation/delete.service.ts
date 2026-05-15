import { logger } from '../../../../../../config';
import { deleteFile as deleteFileFromS3 } from '../../../../../../infrastructure/aws';
import { axiosAssistantInstance } from '../../../../../../interceptors';
import { isAxiosError, AxiosError } from 'axios';
import { DeleteFolderRequest } from '../domain/delete.payload';
import {
  decrementWorkspaceStorage,
  deleteFolderRecursive,
  type FileToDeleteFromStorage,
} from '../data/delete.repository';

export async function deleteService(request: DeleteFolderRequest, workspaceId: string) {
  const { folder, filesToDelete } = await deleteFolderRecursive(request.id, workspaceId);

  await deleteFilesFromStorageAndAssistant(filesToDelete, workspaceId);

  try {
    await axiosAssistantInstance.delete(`/files`, {
      data: {
        folder_id: request.id,
        workspace_id: workspaceId,
      },
    });
  } catch (error) {
    if (isAxiosError(error)) {
      const axiosError = error as AxiosError;
      if (axiosError.response?.status === 404) {
        return;
      }
    }
    logger.warn(error, 'Error deleting folder from assistant index');
  }

  return folder;
}

async function deleteFilesFromStorageAndAssistant(
  filesToDelete: FileToDeleteFromStorage[],
  workspaceId: string,
) {
  for (const file of filesToDelete) {
    if (file.key && file.key !== '') {
      try {
        await deleteFileFromS3(file.key);
      } catch (error) {
        logger.error(error, `Error deleting file key ${file.key} from S3`);
      }
    }

    if (file.size && file.size > 0) {
      await decrementWorkspaceStorage(workspaceId, file.size);
    }
  }
}
