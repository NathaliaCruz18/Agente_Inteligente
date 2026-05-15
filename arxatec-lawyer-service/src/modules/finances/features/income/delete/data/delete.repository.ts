import prisma from '../../../../../../config/prisma_client';

export function findIncomeById(id: string, workspaceId: string) {
  return prisma.finance_income.findFirst({
    where: {
      id,
      workspace_id: workspaceId,
    },
  });
}

const incomeAttachmentFilesWhere = (incomeId: string, workspaceId: string) => ({
  workspace_id: workspaceId,
  file_folders: {
    some: {
      folder: {
        income_id: incomeId,
        workspace_id: workspaceId,
      },
    },
  },
});

export function findIncomeAttachedFiles(incomeId: string, workspaceId: string) {
  return prisma.files
    .findMany({
      where: incomeAttachmentFilesWhere(incomeId, workspaceId),
      select: {
        id: true,
        key: true,
        size: true,
      },
    })
    .then((rows) => rows.map((file) => ({ file })));
}

// Id folder linked to income files (resolve before deleting files)
export async function findIncomeAttachmentFolderIds(
  incomeId: string,
  workspaceId: string,
): Promise<string[]> {
  const rows = await prisma.files.findMany({
    where: incomeAttachmentFilesWhere(incomeId, workspaceId),
    select: {
      file_folders: { select: { folder_id: true } },
    },
  });
  const ids = new Set<string>();
  for (const row of rows) {
    for (const ff of row.file_folders) {
      ids.add(ff.folder_id);
    }
  }
  return [...ids];
}

export function deleteFolderById(folderId: string) {
  return prisma.folders.delete({ where: { id: folderId }, select: { id: true } });
}

export function deleteIncome(id: string) {
  return prisma.finance_income.delete({ where: { id } });
}
