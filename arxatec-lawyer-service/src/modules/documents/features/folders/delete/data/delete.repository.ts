import prisma from '../../../../../../config/prisma_client';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';

export type FileToDeleteFromStorage = { id: string; key: string; size: number | null };

export type DeleteFolderResult = {
  folder: { id: string; workspace_id: string };
  filesToDelete: FileToDeleteFromStorage[];
};

export async function deleteFolderRecursive(
  folderId: string,
  workspaceId: string,
): Promise<DeleteFolderResult> {
  return prisma.$transaction(async (tx) => {
    const folder = await tx.folders.findUnique({
      where: { id: folderId },
      select: { id: true, workspace_id: true },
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

    const folderIdsInTree = await getDescendantFolderIds(tx, folderId);

    const filesToDelete = await tx.files.findMany({
      where: {
        file_folders: {
          some: {},
          every: { folder_id: { in: folderIdsInTree } },
        },
      },
      select: { id: true, key: true, size: true },
    });

    const fileIdsToDelete = filesToDelete.map((f) => f.id);

    await tx.file_folders.deleteMany({
      where: { folder_id: { in: folderIdsInTree } },
    });

    if (fileIdsToDelete.length > 0) {
      await tx.document_blocks.deleteMany({
        where: { file_id: { in: fileIdsToDelete } },
      });
      await tx.files.deleteMany({
        where: { id: { in: fileIdsToDelete } },
      });
    }

    await deleteDescendants(tx, folderId);

    return {
      folder,
      filesToDelete: filesToDelete.map((f) => ({ id: f.id, key: f.key, size: f.size })),
    };
  });
}

async function getDescendantFolderIds(
  tx: Omit<
    typeof prisma,
    '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'
  >,
  folderId: string,
): Promise<string[]> {
  const children = await tx.folders.findMany({
    where: { parent_id: folderId },
    select: { id: true },
  });
  const ids: string[] = [folderId];
  for (const child of children) {
    ids.push(...(await getDescendantFolderIds(tx, child.id)));
  }
  return ids;
}

async function deleteDescendants(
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

  // Recursively delete all children first
  for (const child of children) {
    await deleteDescendants(tx, child.id);
  }

  // Delete current folder
  await tx.folders.delete({
    where: { id: folderId },
  });
}

export const decrementWorkspaceStorage = async (workspaceId: string, size: number) => {
  return await prisma.workspaces.update({
    where: { id: workspaceId },
    data: { storage_used: { decrement: size } },
  });
};
