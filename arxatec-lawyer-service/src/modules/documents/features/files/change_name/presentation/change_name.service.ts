import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { findFileByIdAndWorkspace, updateFileName } from '../data/change_name.repository';

export const changeNameService = async (fileId: string, newName: string, workspaceId: string) => {
  const file = await findFileByIdAndWorkspace(fileId, workspaceId);
  if (!file)
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.FILE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );

  await updateFileName(fileId, newName);
};
