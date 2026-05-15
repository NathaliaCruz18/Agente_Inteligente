import prisma from '../../../../../../config/prisma_client';
import type { PrismaTransactionClient } from '../../../../../../infrastructure/prisma';

export async function getTaskById(
  task_id: string,
  workspace_id: string,
): Promise<{ id: string; column_id: string; parent_id: string | null } | null> {
  return prisma.tasks.findFirst({
    where: {
      id: task_id,
      column: { space: { workspace_id } },
    },
    select: {
      id: true,
      column_id: true,
      parent_id: true,
    },
  });
}

export async function getColumnById(
  column_id: string,
  workspace_id: string,
): Promise<{ id: string; title: string } | null> {
  return prisma.task_columns.findFirst({
    where: {
      id: column_id,
      space: { workspace_id },
    },
    select: {
      id: true,
      title: true,
    },
  });
}

async function reorderByIds(
  tx: PrismaTransactionClient,
  ids: string[],
): Promise<void> {
  await Promise.all(
    ids.map((id, index) =>
      tx.tasks.update({
        where: { id },
        data: { position: index + 1 },
        select: { id: true },
      }),
    ),
  );
}

export async function moveTask(
  task_id: string,
  source_column_id: string,
  parent_id: string | null,
  target_column_id: string,
  target_index: number,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    if (parent_id) {
      const siblings = await tx.tasks.findMany({
        where: {
          column_id: source_column_id,
          parent_id,
        },
        orderBy: { position: 'asc' },
        select: { id: true },
      });

      const ids = siblings.map((t) => t.id);
      const currentIndex = ids.indexOf(task_id);
      const reordered = ids.filter((id) => id !== task_id);

      reordered.splice(Math.min(target_index, reordered.length), 0, task_id);

      if (currentIndex !== -1) {
        await reorderByIds(tx, reordered);
      }

      return;
    }

    const sourceRoots = await tx.tasks.findMany({
      where: { column_id: source_column_id, parent_id: null },
      orderBy: { position: 'asc' },
      select: { id: true },
    });

    const sourceIds = sourceRoots.map((t) => t.id).filter((id) => id !== task_id);

    const destinationRoots = await tx.tasks.findMany({
      where: { column_id: target_column_id, parent_id: null },
      orderBy: { position: 'asc' },
      select: { id: true },
    });

    const destinationIds = destinationRoots.map((t) => t.id).filter((id) => id !== task_id);

    if (source_column_id !== target_column_id) {
      await tx.tasks.update({
        where: { id: task_id },
        data: { column_id: target_column_id },
        select: { id: true },
      });

      await tx.tasks.updateMany({
        where: { parent_id: task_id },
        data: { column_id: target_column_id },
      });

      await reorderByIds(tx, sourceIds);
    }

    destinationIds.splice(Math.min(target_index, destinationIds.length), 0, task_id);
    await reorderByIds(tx, destinationIds);
  });
}