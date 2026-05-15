import prisma from '../../../../../../config/prisma_client';

export async function deleteColumnById(space_id: string, column_id: string) {
  return prisma.task_columns.deleteMany({
    where: { id: column_id, space_id: space_id },
  });
}

export async function findColumnById(id: string, workspace_id: string) {
  return prisma.task_columns.findFirst({
    where: {
      id,
      space: {
        workspace_id: workspace_id,
      },
    },
    select: { id: true, space_id: true },
  });
}
