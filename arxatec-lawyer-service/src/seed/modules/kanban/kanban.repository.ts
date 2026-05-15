import prisma from '../../../config/prisma_client';
import { toPrismaModuleFile } from '../../../infrastructure/mappers/documents';
import { MODULES_FILES } from '../../../types';
import { CreateSpaceInput, CreateTaskColumnInput, CreateTaskInput } from './kanban.types';
import { generateSnowflakeId } from '../../../utils/snowflake_id';

export async function createMultipleSpaces(data: CreateSpaceInput[]) {
  return prisma.spaces.createMany({
    data: data.map((space) => ({
      id: generateSnowflakeId(),
      name: space.name,
      icon: space.icon,
      workspace_id: space.workspace_id,
    })),
  });
}

export async function getSpacesByWorkspaceId(workspaceId: string) {
  return prisma.spaces.findMany({
    where: {
      workspace_id: workspaceId,
    },
  });
}

export async function createMultipleTaskColumns(data: CreateTaskColumnInput[]) {
  return prisma.task_columns.createMany({
    data: data.map((column) => ({
      title: column.title,
      position: column.position,
      space_id: column.space_id,
    })),
  });
}

export async function getColumnsBySpaceId(spaceId: string) {
  return prisma.task_columns.findMany({
    where: {
      space_id: spaceId,
    },
    orderBy: {
      position: 'asc',
    },
  });
}

export async function createMultipleTasks(data: CreateTaskInput[]) {
  const tasksModule = toPrismaModuleFile(MODULES_FILES.TASKS);

  return prisma.$transaction(async (tx) => {
    const workspaceByColumnId = new Map<string, string>();

    for (const task of data) {
      let workspaceId = workspaceByColumnId.get(task.column_id);
      if (!workspaceId) {
        const column = await tx.task_columns.findUnique({
          where: { id: task.column_id },
          select: { space: { select: { workspace_id: true } } },
        });
        if (!column) {
          throw new Error(`Column not found: ${task.column_id}`);
        }
        workspaceId = column.space.workspace_id;
        workspaceByColumnId.set(task.column_id, workspaceId);
      }

      const created = await tx.tasks.create({
        data: {
          title: task.title,
          description: task.description ?? null,
          position: task.position,
          start_date: task.start_date ?? null,
          due_date: task.due_date ?? null,
          column_id: task.column_id,
          case_id: task.case_id ?? null,
        },
      });

      const nameFolder = `${created.title ?? ''} - ${created.id}`;
      await tx.folders.create({
        data: {
          workspace_id: workspaceId,
          name: nameFolder,
          parent_id: null,
          module: tasksModule,
          task_id: created.id,
        },
      });
    }
  });
}
