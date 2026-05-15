import prisma from '../../../../../../config/prisma_client';

export async function getIncomeById(incomeId: string, workspaceId: string) {
  const income = await prisma.finance_income.findFirst({
    where: {
      id: incomeId,
      workspace_id: workspaceId,
    },
    include: {
      income_folder: {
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

  if (!income) return null;

  const { income_folder, ...rest } = income;
  return {
    ...rest,
    folder_id: income_folder?.id ?? null,
    files: income_folder?.file_folders.map((ff) => ff.file) ?? [],
  };
}
