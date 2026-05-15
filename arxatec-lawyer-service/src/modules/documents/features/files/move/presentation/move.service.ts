import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import {
  findFileById,
  findFolderById,
  deleteFileFolder,
  createFileFolder,
  checkFileNameExistsInFolder,
  updateFileName,
} from '../data/move.repository';

const generateUniqueFileName = (originalName: string, existingNames: Set<string>): string => {
  const lastDotIndex = originalName.lastIndexOf('.');
  const nameWithoutExtension =
    lastDotIndex !== -1 ? originalName.substring(0, lastDotIndex) : originalName;
  const extension = lastDotIndex !== -1 ? originalName.substring(lastDotIndex) : '';

  let counter = 1;
  let newName = originalName;

  while (existingNames.has(newName)) {
    newName = `${nameWithoutExtension} (${counter})${extension}`;
    counter++;
  }

  return newName;
};

export const moveService = async (
  fileId: string,
  targetFolderId: string | undefined,
  workspaceId: string,
) => {
  // Verify that the file exists and belongs to the workspace
  const file = await findFileById(fileId, workspaceId);

  if (!file) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.FILE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  // Get the current relationship of the file with a folder (if it exists)
  const currentFileFolder = file.file_folders[0];

  let finalFileName = file.name;
  const checkedNames = new Set<string>();

  // Check if a file with the same name already exists in the target location
  const nameExists = await checkFileNameExistsInFolder(file.name, targetFolderId, workspaceId, fileId);

  if (nameExists) {
    // Generate a unique name by adding a counter
    checkedNames.add(file.name);
    let counter = 1;
    let candidateName = file.name;

    // Keep checking until we find a unique name
    while (await checkFileNameExistsInFolder(candidateName, targetFolderId, workspaceId, fileId)) {
      candidateName = generateUniqueFileName(file.name, checkedNames);
      checkedNames.add(candidateName);
      counter++;

      // Safety limit to prevent infinite loops
      if (counter > 1000) {
        throw new AppError(
          DOCUMENTS_FOLDERS_MESSAGES.FILE_UNABLE_GENERATE_UNIQUE_FILE_NAME_ERROR,
          HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
        );
      }
    }

    finalFileName = candidateName;
    // Update the file name in the database
    await updateFileName(fileId, finalFileName);
  }

  // If targetFolderId is provided, verify that it exists and belongs to the workspace
  if (targetFolderId) {
    const targetFolder = await findFolderById(targetFolderId, workspaceId);

    if (!targetFolder) {
      throw new AppError(
        DOCUMENTS_FOLDERS_MESSAGES.FOLDER_NOT_FOUND_ERROR,
        HttpStatusCodes.NOT_FOUND.code,
      );
    }

    // If the file is already in a folder, delete the previous relationship
    if (currentFileFolder) {
      await deleteFileFolder(currentFileFolder.id);
    }

    // Create new relationship with the target folder
    await createFileFolder(fileId, targetFolderId);
  } else {
    // If targetFolderId is not provided, move the file to root (remove relationship)
    if (currentFileFolder) {
      await deleteFileFolder(currentFileFolder.id);
    }
  }

  return { newName: finalFileName !== file.name ? finalFileName : undefined };
};
