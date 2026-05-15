import prisma from '../../../../../../config/prisma_client';
import type { TaskTagColor } from '../../../../../../types';

export async function findSpaceById(spaceId: string, workspaceId: string) {
  return prisma.spaces.findFirst({
    where: { id: spaceId, workspace_id: workspaceId },
    select: { id: true },
  });
}

export async function validateTagNameExists(name: string, spaceId: string) {
  const found = await prisma.task_tags.findFirst({
    where: { name, space_id: spaceId },
    select: { id: true },
  });

  return found !== null;
}

export async function createTag(spaceId: string, name: string, color: TaskTagColor) {
  await prisma.task_tags.create({
    data: { space_id: spaceId, name, color },
    select: { id: true },
  });
}
