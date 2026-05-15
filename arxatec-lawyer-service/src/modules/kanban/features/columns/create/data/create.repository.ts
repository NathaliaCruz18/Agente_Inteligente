import prisma from '../../../../../../config/prisma_client';

interface CreateColumnInput {
  title: string;
  space_id: string;
}

export async function createColumn(data: CreateColumnInput) {
  const lastColumn = await prisma.task_columns.findFirst({
    where: { space_id: data.space_id },
    orderBy: { position: 'desc' },
  });

  const nextPosition = (lastColumn?.position ?? 0) + 1;

  return prisma.task_columns.create({
    data: {
      title: data.title.trim(),
      position: nextPosition,
      space_id: data.space_id,
    },
    select: {
      id: true,
    },
  });
}
