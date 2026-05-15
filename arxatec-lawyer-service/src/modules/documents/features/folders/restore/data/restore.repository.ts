import prisma from '../../../../../../config/prisma_client';

export async function restoreFolderRecursive(folderId: string, workspaceId: string) {
  return prisma.$transaction(async (tx) => {
    const folder = await tx.folders.findUnique({
      where: { id: folderId },
      select: { id: true, workspace_id: true, archived: true },
    });

    if (!folder) {
      return null;
    }

    if (folder.workspace_id !== workspaceId) {
      return null;
    }

    // Restore the folder and all its descendants recursively
    await restoreDescendants(tx, folderId);

    // Restore all files associated with folders in this hierarchy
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
      data: { archived: false },
    });

    return folder;
  });
}

async function restoreDescendants(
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

  // Restore current folder
  await tx.folders.update({
    where: { id: folderId },
    data: { archived: false },
  });

  // Recursively restore all children
  for (const child of children) {
    await restoreDescendants(tx, child.id);
  }
}
