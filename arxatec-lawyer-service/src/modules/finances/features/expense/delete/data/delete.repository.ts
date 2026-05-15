import prisma from '../../../../../../config/prisma_client';

export function findExpenseById(id: string, workspaceId: string) {
  return prisma.finance_expense.findFirst({
    where: {
      id,
      workspace_id: workspaceId,
    },
  });
}

const expenseAttachmentFilesWhere = (expenseId: string, workspaceId: string) => ({
  workspace_id: workspaceId,
  file_folders: {
    some: {
      folder: {
        expense_id: expenseId,
        workspace_id: workspaceId,
      },
    },
  },
});

export function findExpenseAttachedFiles(expenseId: string, workspaceId: string) {
  return prisma.files.findMany({
    where: expenseAttachmentFilesWhere(expenseId, workspaceId),
    select: {
      id: true,
      key: true,
      size: true,
    },
  }).then((rows) => rows.map((file) => ({ file })));
}

// Id folder linked to expense files (resolve before deleting files)
export async function findExpenseAttachmentFolderIds(
  expenseId: string,
  workspaceId: string,
): Promise<string[]> {
  const rows = await prisma.files.findMany({
    where: expenseAttachmentFilesWhere(expenseId, workspaceId),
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

export function deleteExpense(id: string) {
  return prisma.finance_expense.delete({ where: { id } });
}
