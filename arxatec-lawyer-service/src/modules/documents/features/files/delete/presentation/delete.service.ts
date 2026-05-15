import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { deleteFile as deleteFileFromS3 } from '../../../../../../infrastructure/aws';
import {
  findFileById,
  deleteFile,
  decrementWorkspaceStorage,
  removeFileReferencesFromCaseEntities,
} from '../data/delete.repository';
import { logger } from '../../../../../../config';
import { axiosAssistantInstance } from '../../../../../../interceptors';
import { isAxiosError, AxiosError } from 'axios';

export const deleteService = async (fileId: string, workspaceId: string) => {
  // Verify that the file exists and belongs to the workspace
  const file = await findFileById(fileId, workspaceId);

  if (!file)
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.FILE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );

  if (file.key && file.key !== '') {
    try {
      await deleteFileFromS3(file.key);
    } catch (error) {
      logger.error(error, 'Error deleting file from S3');
      throw new AppError(
        DOCUMENTS_FOLDERS_MESSAGES.FILE_FAILED_TO_DELETE_ERROR,
        HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
      );
    }
  }

  // Delete file from database
  await deleteFile(fileId);

  // Delete case_entities reference to the file
  await removeFileReferencesFromCaseEntities(fileId, workspaceId);

  if (file.size) {
    await decrementWorkspaceStorage(workspaceId, file.size);
  }

  if (file.key && file.key !== '') {
    try {
      await axiosAssistantInstance.delete(`/files`, {
        data: {
          file_id: fileId,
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
      logger.warn(error, 'Error deleting file from assistant index');
    }
  }
};
