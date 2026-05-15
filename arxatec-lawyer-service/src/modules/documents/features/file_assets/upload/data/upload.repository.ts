import prisma from '../../../../../../config/prisma_client';

export const createFileAsset = async (
  fileId: string,
  workspaceId: string,
  url: string,
  key: string,
  name?: string,
  size?: number,
  mimeType?: string,
) => {
  return prisma.file_assets.create({
    data: {
      file_id: fileId,
      workspace_id: workspaceId,
      url,
      key,
      name,
      size,
      mime_type: mimeType,
    },
  });
};

export const findWorkspaceFileById = async (
  fileId: string,
  workspaceId: string,
) => {
  return prisma.files.findFirst({
    where: {
      id: fileId,
      workspace_id: workspaceId,
      archived: false,
    },
    select: {
      id: true,
    },
  });
};

export const getWorkspaceStorage = async (workspaceId: string) => {
  return prisma.workspaces.findUnique({
    where: { id: workspaceId },
    select: {
      storage_used: true,
      subscription: {
        select: {
          plan: {
            select: {
              storage_limit: true,
            },
          },
        },
      },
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