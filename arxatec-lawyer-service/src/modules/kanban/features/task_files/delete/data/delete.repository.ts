import prisma from '../../../../../../config/prisma_client';

export const findTaskFileForDelete = async (taskId: string, fileId: string, workspaceId: string) => {
  return prisma.file_folders.findFirst({
    where: {
      file_id: fileId,
      folder: {
        task_id: taskId,
        workspace_id: workspaceId,
      },
    },
    select: {
      folder: {
        select: {
          task: { select: { parent_id: true } },
        },
      },
      file: { select: { id: true, key: true, size: true } },
    },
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
