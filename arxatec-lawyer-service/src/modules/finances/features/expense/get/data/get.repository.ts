import prisma from '../../../../../../config/prisma_client';

export async function getExpenseById(expenseId: string, workspaceId: string) {
  const expense = await prisma.finance_expense.findFirst({
    where: {
      id: expenseId,
      workspace_id: workspaceId,
    },
    include: {
      expense_folder: {
        select: {
          id: true,
          file_folders: {
            orderBy: { added_at: 'asc' },
            include: {
              file: {
                select: {
                  id: true,
                  name: true,
                  mime_type: true,
                  size: true,
                  created_at: true,
                  updated_at: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!expense) return null;

  const { expense_folder, ...rest } = expense;
  return {
    ...rest,
    folder_id: expense_folder?.id ?? null,
    files: expense_folder?.file_folders.map((ff) => ff.file) ?? [],
  };
}
