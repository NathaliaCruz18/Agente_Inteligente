import prisma from '../../../../../../config/prisma_client';

export async function findSpaceById(spaceId: string, workspaceId: string) {
  return prisma.spaces.findFirst({
    where: { id: spaceId, workspace_id: workspaceId },
    select: { id: true },
  });
}

export async function tagExists(tagId: string, spaceId: string) {
  const found = await prisma.task_tags.findFirst({
    where: { id: tagId, space_id: spaceId },
    select: { id: true },
  });

  return found !== null;
}

export async function deleteTag(tagId: string) {
  await prisma.task_tags.delete({
    where: { id: tagId },
    select: { id: true },
  });
}
