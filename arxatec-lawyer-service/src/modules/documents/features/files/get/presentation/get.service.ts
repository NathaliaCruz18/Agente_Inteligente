import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { findFileById } from '../data/get.repository';

export const getFileService = async (fileId: string, workspaceId: string) => {
  const file = await findFileById(fileId, workspaceId);
  if (!file)
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.FILE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );

  return file;
};
