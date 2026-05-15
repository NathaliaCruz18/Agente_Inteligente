import { HttpStatusCodes } from '../../../../../../constants';
import { FILE_TYPE, FileType, ModuleFiles, MODULES_FILES } from '../../../../../../types';
import { AppError } from '../../../../../../utils';
import {
  findChildFolders,
  findFileByFolderId,
  findFilesByIds,
  findFilesWithoutFolder,
  findFolderById,
  findFolderWithoutParent,
} from '../data/get_list.repository';

export const getListService = async (
  workspaceId: string,
  folderId?: string | null,
  search?: string,
  type?: FileType,
  mimeTypes?: string[],
  module: ModuleFiles = MODULES_FILES.UNIT,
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

    // If filters resulted in empty results, retry without filters
    const hasFilters = search || mimeTypes;
    if (hasFilters && childFolders.length === 0 && files.length === 0) {
      // Retry without filters
      if (type !== FILE_TYPE.FILE) {
        childFolders = await findChildFolders(folderId, workspaceId);
      }
      if (type !== FILE_TYPE.FOLDER) {
        const folderFiles = await findFileByFolderId(folderId);
        const fileIds = folderFiles.map((file) => file.file_id);
        files = fileIds.length > 0 ? await findFilesByIds(fileIds, undefined, undefined, workspaceId) : [];
      }
    }

    return {
      folder: folder,
      folders: childFolders,
      files: files,
    };
  }

  // Folder and files at root level (without parent_id)
  let rootFolders: Awaited<ReturnType<typeof findFolderWithoutParent>> = [];
  let rootFiles: Awaited<ReturnType<typeof findFilesWithoutFolder>> = [];

  if (type !== FILE_TYPE.FILE) {
    rootFolders = await findFolderWithoutParent(workspaceId, search, module);
  }

  if (type !== FILE_TYPE.FOLDER) {
    rootFiles = await findFilesWithoutFolder(workspaceId, search, mimeTypes, module);
  }

  // If filters resulted in empty results, retry without filters
  const hasFilters = search || mimeTypes;
  if (hasFilters && rootFolders.length === 0 && rootFiles.length === 0) {
    // Retry without filters
    if (type !== FILE_TYPE.FILE) {
      rootFolders = await findFolderWithoutParent(workspaceId, undefined, module);
    }
    if (type !== FILE_TYPE.FOLDER) {
      rootFiles = await findFilesWithoutFolder(workspaceId, undefined, undefined, module);
    }
  }

  return {
    folder: null,
    folders: rootFolders,
    files: rootFiles,
  };
};
