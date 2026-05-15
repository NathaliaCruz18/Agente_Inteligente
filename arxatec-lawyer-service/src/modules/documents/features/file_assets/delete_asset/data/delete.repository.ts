import prisma from '../../../../../../config/prisma_client';

export const findFileAssetById = async (assetId: string, workspaceId: string) => {
  return prisma.file_assets.findFirst({
    where: {
      id: assetId,
      workspace_id: workspaceId,
    },
    select: {
      id: true,
      key: true,
      size: true,
      workspace_id: true,
    },
  });
};

export const deleteFileAssetById = async (assetId: string) => {
  return prisma.file_assets.delete({
    where: {
      id: assetId,
    },
  });
};

export const incrementWorkspaceStorage = async (
  workspaceId: string,
  size: number,
) => {
  return prisma.workspaces.update({
    where: { id: workspaceId },
    data: {
      storage_used: {
        increment: size,
      },
    },
    select: {
      id: true,
      storage_used: true,
    },
  });
};