import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { RestoreFolderRequest } from '../domain/restore.payload';
import { restoreFolderRecursive } from '../data/restore.repository';

export async function restoreService(request: RestoreFolderRequest, workspaceId: string) {
  const folder = await restoreFolderRecursive(request.id, workspaceId);

  if (!folder) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.FOLDER_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  if (folder.workspace_id !== workspaceId) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.FOLDER_FORBIDDEN_ERROR,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  return folder;
}
