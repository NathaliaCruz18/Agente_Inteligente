import prisma from '../../../../../../config/prisma_client';

export async function findTaskForDeletion(task_id: string, workspace_id: string) {
  return prisma.tasks.findFirst({
    where: {
      id: task_id,
      column: { space: { workspace_id } },
    },
    select: { id: true, parent_id: true },
  });
}

/** Carpetas raíz vinculadas a cada tarea (adjuntos). */
export async function findTaskRootFolderIds(taskIds: string[], workspace_id: string): Promise<string[]> {
  if (taskIds.length === 0) return [];

  const rows = await prisma.folders.findMany({
    where: {
      task_id: { in: taskIds },
      workspace_id,
    },
    select: { id: true },
  });
  return rows.map((r) => r.id);
}

/** Raíz + todas las subcarpetas (BFS). */
export async function collectFolderSubtreeIds(rootFolderId: string): Promise<string[]> {
  const result: string[] = [];
  let frontier: string[] = [rootFolderId];

  while (frontier.length > 0) {
    result.push(...frontier);
    const children = await prisma.folders.findMany({
      where: { parent_id: { in: frontier } },
      select: { id: true },
    });
    frontier = children.map((c) => c.id);
  }

  return result;
}

export async function findFilesInFolderIds(
  folderIds: string[],
): Promise<Array<{ id: string; key: string; size: number | null }>> {
  if (folderIds.length === 0) return [];

  const links = await prisma.file_folders.findMany({
    where: { folder_id: { in: folderIds } },
    select: {
      file: { select: { id: true, key: true, size: true } },
    },
  });

  return links.map((l) => l.file);
}

export function deleteTaskMessagesForTaskIds(taskIds: string[]) {
  if (taskIds.length === 0) return Promise.resolve({ count: 0 });
  return prisma.task_messages.deleteMany({ where: { task_id: { in: taskIds } } });
}

export function deleteFolderById(folderId: string) {
  return prisma.folders.delete({ where: { id: folderId }, select: { id: true } });
}

export async function deleteTaskByIdInWorkspace(
  task_id: string,
  workspace_id: string,
): Promise<number> {
  const result = await prisma.tasks.deleteMany({
    where: {
      id: task_id,
      column: {
        space: {
          workspace_id,
        },
      },
    },
  });

  return result.count;
}
