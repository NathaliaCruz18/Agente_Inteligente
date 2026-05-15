import prisma from '../../../../../../config/prisma_client';

export const findAssetByIdOnly = async (id: string) => {
  return prisma.file_assets.findUnique({
    where: { id },
  });
};

export const findFileByIdOnly = async (id: string) => {
  return prisma.files.findUnique({
    where: { id },
  });
};
