import { HttpStatusCodes } from '../../../../../../constants';
import { FILE_TYPE, FileType } from '../../../../../../types';
import { AppError } from '../../../../../../utils';
import {
  findChildFolders,
  findFileByFolderId,
  findFilesByIds,
  findArchivedFiles,
  findFolderById,
  findArchivedFolders,
} from '../data/get_archived.repository';

export const getArchivedService = async (
  workspaceId: string,
  folderId?: string | null,
  search?: string,
  type?: FileType,
  mimeTypes?: string[],
) => {
  if (folderId) {
    // Verify that the folder exists and belongs to the workspace
    const folder = await findFolderById(folderId, workspaceId);
    if (!folder) throw new AppError('Folder not found', HttpStatusCodes.NOT_FOUND.code);

    let childFolders: Awaited<ReturnType<typeof findChildFolders>> = [];
    let files: Awaited<ReturnType<typeof findFilesByIds>> = [];

    // Get child folders if type is not 'file'
    if (type !== FILE_TYPE.FILE) {
      childFolders = await findChildFolders(folderId, workspaceId, search);
    }

    // Get files in the folder if type is not 'folder'
    if (type !== FILE_TYPE.FOLDER) {
      const folderFiles = await findFileByFolderId(folderId);
      const fileIds = folderFiles.map((file) => file.file_id);
      files = fileIds.length > 0 ? await findFilesByIds(fileIds, search, mimeTypes, workspaceId) : [];
    }

    return {
      folder: folder,
      folders: childFolders,
      files: files,
    };
  }

  // Folder and files at root level (archived)
  let rootFolders: Awaited<ReturnType<typeof findArchivedFolders>> = [];
  let rootFiles: Awaited<ReturnType<typeof findArchivedFiles>> = [];

  if (type !== FILE_TYPE.FILE) {
    rootFolders = await findArchivedFolders(workspaceId, search);
  }

  if (type !== FILE_TYPE.FOLDER) {
    rootFiles = await findArchivedFiles(workspaceId, search, mimeTypes);
  }

  return {
    folder: null,
    folders: rootFolders,
    files: rootFiles,
  };
};
