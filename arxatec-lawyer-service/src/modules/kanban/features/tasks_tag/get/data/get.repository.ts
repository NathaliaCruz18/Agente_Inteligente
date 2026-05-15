import prisma from '../../../../../../config/prisma_client';
import type { TaskTagBasic } from '../../../../../../types';

export async function findSpaceById(spaceId: string, workspaceId: string) {
  return prisma.spaces.findFirst({
    where: { id: spaceId, workspace_id: workspaceId },
    select: { id: true },
  });
}

export async function findTagById(tagId: string, spaceId: string): Promise<TaskTagBasic | null> {
  return prisma.task_tags.findFirst({
    where: { id: tagId, space_id: spaceId },
    select: { id: true, name: true, color: true },
  });
}
