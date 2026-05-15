import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import {
  findFolderByIdAndWorkspace,
  checkDuplicateFolderName,
  updateFolderName,
} from '../data/change_name.repository';

export const changeNameService = async (folderId: string, newName: string, workspaceId: string) => {
  const folder = await findFolderByIdAndWorkspace(folderId, workspaceId);

  if (!folder) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.FOLDER_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  const duplicateFolder = await checkDuplicateFolderName(
    workspaceId,
    folder.parent_id,
    newName,
    folderId,
  );

  if (duplicateFolder) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.DUPLICATE_FOLDER_NAME_ERROR,
      HttpStatusCodes.CONFLICT.code,
    );
  }

  await updateFolderName(folderId, newName);
};
