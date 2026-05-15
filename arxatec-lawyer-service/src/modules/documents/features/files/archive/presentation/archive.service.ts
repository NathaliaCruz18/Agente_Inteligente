import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { findFileById, archiveFile } from '../data/archive.repository';

export const archiveService = async (fileId: string, workspaceId: string) => {
  // Verify that the file exists and belongs to the workspace
  const file = await findFileById(fileId, workspaceId);

  if (!file)
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.FILE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );

  // Verify if the file is already archived
  if (file.archived)
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.FILE_IS_ALREDY_ARCHIVED_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  // Archive the file
  await archiveFile(fileId);
};
