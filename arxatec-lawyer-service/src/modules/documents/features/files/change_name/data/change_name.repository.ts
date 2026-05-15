import prisma from '../../../../../../config/prisma_client';

export const findFileByIdAndWorkspace = async (fileId: string, workspaceId: string) => {
  return prisma.files.findFirst({
    where: {
      id: fileId,
      workspace_id: workspaceId,
      archived: false,
    },
    select: {
      id: true,
      name: true,
    },
  });
};

export const updateFileName = async (fileId: string, newName: string) => {
  return prisma.files.update({
    where: { id: fileId },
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
