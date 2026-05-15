import prisma from '../../../../../../config/prisma_client';

export const findIncomeFileForDelete = async (incomeId: string, fileId: string, workspaceId: string) => {
  return prisma.files.findFirst({
    where: {
      id: fileId,
      workspace_id: workspaceId,
      file_folders: {
        some: {
          folder: {
            income_id: incomeId,
            workspace_id: workspaceId,
          },
        },
      },
    },
    select: { id: true, key: true, size: true },
  });
};

export const deleteFileRow = async (fileId: string) => {
  return prisma.files.delete({
    where: { id: fileId },
    select: { id: true },
  });
};

export const decrementWorkspaceStorage = async (workspaceId: string, size: number) => {
  return prisma.workspaces.update({
    where: { id: workspaceId },
    data: { storage_used: { decrement: size } },
    select: { id: true },
  });
};
