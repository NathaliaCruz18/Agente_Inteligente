import prisma from '../../../../../../config/prisma_client';

export const findFolderByIdAndWorkspace = async (folderId: string, workspaceId: string) => {
  return prisma.folders.findFirst({
    where: {
      id: folderId,
      workspace_id: workspaceId,
      archived: false,
    },
    select: {
      id: true,
      name: true,
      parent_id: true,
      workspace_id: true,
      module: true,
    },
  });
};

export const checkDuplicateFolderName = async (
  workspaceId: string,
  parentId: string | null,
  name: string,
  excludeFolderId: string,
) => {
  return prisma.folders.findFirst({
    where: {
      workspace_id: workspaceId,
      parent_id: parentId,
      name: name,
      id: { not: excludeFolderId },
      archived: false,
    },
    select: {
      id: true,
    },
  });
};

export const updateFolderName = async (folderId: string, newName: string) => {
  return prisma.folders.update({
    where: { id: folderId },
    data: {
      name: newName,
      updated_at: new Date(),
    },
    select: {
      id: true,
      name: true,
      updated_at: true,
    },
  });
};
