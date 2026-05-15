import prisma from '../../../../../../config/prisma_client';

export const findFileById = async (fileId: string, workspaceId: string) => {
  return prisma.files.findFirst({
    where: {
      id: fileId,
      workspace_id: workspaceId,
    },
    select: {
      id: true,
      workspace_id: true,
      key: true,
      name: true,
      size: true,
    },
  });
};

export const deleteFile = async (fileId: string) => {
  return prisma.$transaction([
    prisma.document_blocks.deleteMany({
      where: { file_id: fileId },
    }),
    prisma.files.delete({
      where: { id: fileId },
    }),
  ]);
};

export const decrementWorkspaceStorage = async (workspaceId: string, size: number) => {
  return prisma.workspaces.update({
    where: { id: workspaceId },
    data: {
      storage_used: {
        decrement: size,
      },
    },
  });
};

export const removeFileReferencesFromCaseEntities = async (fileId: string, workspaceId: string) => {
  const entities = await prisma.case_entities.findMany({
    where: {
      workspace_id: workspaceId,
      reference_file_ids: { has: fileId },
    },
    select: {
      id: true,
      reference_file_ids: true,
      reference_pages: true,
    },
  });

  if (entities.length === 0) return;

  await prisma.$transaction(
    entities.map((entity) => {
      const nextFileIds: string[] = [];
      const nextPages: number[] = [];

      for (let i = 0; i < entity.reference_file_ids.length; i++) {
        const currentFileId = entity.reference_file_ids[i];
        if (currentFileId === fileId) continue;

        nextFileIds.push(currentFileId);
        nextPages.push(entity.reference_pages[i] ?? 0);
      }

      return prisma.case_entities.update({
        where: { id: entity.id },
        data: {
          reference_file_ids: nextFileIds,
          reference_pages: nextPages,
        },
      });
    }),
  );
};
