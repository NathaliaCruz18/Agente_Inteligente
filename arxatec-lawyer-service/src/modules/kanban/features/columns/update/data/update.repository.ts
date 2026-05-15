import prisma from '../../../../../../config/prisma_client';

interface UpdateColumnInput {
  id: string;
  space_id: string;
  title?: string;
  position?: number;
}

export async function findColumnById(id: string, workspace_id: string) {
  return prisma.task_columns.findFirst({
    where: {
      id,
      space: {
        workspace_id: workspace_id,
      },
    },
    select: { id: true, position: true, title: true, space_id: true },
  });
}

export async function updateColumn(data: UpdateColumnInput) {
  return prisma.task_columns.updateMany({
    where: { id: data.id, space_id: data.space_id },
    data: {
      title: data.title,
      position: data.position,
    },
  });
}

export async function reorderColumns(
  spaceId: string,
  columnId: string,
  oldPosition: number,
  newPosition: number,
) {
  return prisma.$transaction(async (tx) => {
    // Step 1: Move the target column to a very negative temporary position
    await tx.task_columns.update({
      where: { id: columnId },
      data: { position: -1000 },
    });

    if (newPosition < oldPosition) {
      // Moving to the left (e.g., from position 3 to 0)
      // Columns between newPosition and oldPosition-1 are moved to temporary negative positions
      const columnsToShift = await tx.task_columns.findMany({
        where: {
          space_id: spaceId,
          position: {
            gte: newPosition,
            lt: oldPosition,
          },
        },
        orderBy: { position: 'asc' },
      });

      // Moving to temporary negative positions
      for (let i = 0; i < columnsToShift.length; i++) {
        await tx.task_columns.update({
          where: { id: columnsToShift[i].id },
          data: { position: -(i + 1) },
        });
      }

      // Step 2: Place the target column in its new position
      await tx.task_columns.update({
        where: { id: columnId },
        data: { position: newPosition },
      });

      // Step 3: Move the temporary columns to their final positions (incremented by 1)
      for (let i = 0; i < columnsToShift.length; i++) {
        await tx.task_columns.update({
          where: { id: columnsToShift[i].id },
          data: { position: newPosition + i + 1 },
        });
      }
    } else {
      // Moving to the right (e.g., from position 0 to 3)
      // Columns between oldPosition+1 and newPosition are moved to temporary negative positions
      const columnsToShift = await tx.task_columns.findMany({
        where: {
          space_id: spaceId,
          position: {
            gt: oldPosition,
            lte: newPosition,
          },
        },
        orderBy: { position: 'asc' },
      });

      // Moving to temporary negative positions
      for (let i = 0; i < columnsToShift.length; i++) {
        await tx.task_columns.update({
          where: { id: columnsToShift[i].id },
          data: { position: -(i + 1) },
        });
      }

      // Step 2: Place the target column in its new position
      await tx.task_columns.update({
        where: { id: columnId },
        data: { position: newPosition },
      });

      // Step 3: Move the temporary columns to their final positions (decremented by 1)
      for (let i = 0; i < columnsToShift.length; i++) {
        await tx.task_columns.update({
          where: { id: columnsToShift[i].id },
          data: { position: oldPosition + i },
        });
      }
    }
  });
}
