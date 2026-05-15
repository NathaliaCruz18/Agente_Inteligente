import prisma from '../../../../../../config/prisma_client';
import type { TaskTagColor } from '../../../../../../types';

export async function findSpaceById(spaceId: string, workspaceId: string) {
  return prisma.spaces.findFirst({
    where: { id: spaceId, workspace_id: workspaceId },
    select: { id: true },
  });
}

export async function findTagById(tagId: string, spaceId: string) {
  return prisma.task_tags.findFirst({
    where: { id: tagId, space_id: spaceId },
    select: { id: true, name: true, color: true },
  });
}

export async function validateTagNameExists(name: string, spaceId: string, excludeId: string) {
  const found = await prisma.task_tags.findFirst({
    where: { name, space_id: spaceId, id: { not: excludeId } },
    select: { id: true },
  });

  return found !== null;
}

export async function updateTag(
  tagId: string,
  spaceId: string,
  patch: { name?: string; color?: TaskTagColor },
): Promise<void> {
  await prisma.task_tags.update({
    where: { id: tagId },
    data: { ...patch, space_id: spaceId },
    select: { id: true },
  });
}
