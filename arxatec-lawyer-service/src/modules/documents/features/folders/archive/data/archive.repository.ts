import prisma from '../../../../../../config/prisma_client';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';

export async function archiveFolderRecursive(folderId: string, workspaceId: string) {
  return prisma.$transaction(async (tx) => {
    const folder = await tx.folders.findUnique({
      where: { id: folderId },
      select: { id: true, workspace_id: true, archived: true },
    });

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

    // Archive the folder and all its descendants recursively
    await archiveDescendants(tx, folderId);

    // Archive all files associated with folders in this hierarchy
    await tx.files.updateMany({
      where: {
        file_folders: {
          some: {
            folder: {
              id: folderId,
            },
          },
        },
      },
      data: { archived: true },
    });

    return folder;
  });
}

async function archiveDescendants(
  tx: Omit<
    typeof prisma,
    '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'
  >,
  folderId: string,
) {
  // Get all child folders
  const children = await tx.folders.findMany({
    where: { parent_id: folderId },
    select: { id: true },
  });

  // Archive current folder
  await tx.folders.update({
    where: { id: folderId },
    data: { archived: true },
  });

  // Recursively archive all children
  for (const child of children) {
    await archiveDescendants(tx, child.id);
  }
}
