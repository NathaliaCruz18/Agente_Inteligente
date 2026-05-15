import { AppError } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { getFolderById } from '../data/get.repository';

export async function getService(folderId: string, workspaceId: string) {
  const folder = await getFolderById(folderId, workspaceId);

  if (!folder) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.FOLDER_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  return folder;
}
