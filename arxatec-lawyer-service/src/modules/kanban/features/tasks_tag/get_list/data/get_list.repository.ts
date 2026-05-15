import prisma from '../../../../../../config/prisma_client';

export async function validateSpaceBelongsToWorkspace(spaceId: string, workspaceId: string) {
  const found = await prisma.spaces.findFirst({
    where: { id: spaceId, workspace_id: workspaceId },
    select: { id: true },
  });

  return found !== null;
}

export function findTags(spaceId: string) {
  return prisma.task_tags.findMany({
    where: {
      space_id: spaceId,
    },
    orderBy: { created_at: 'desc' },
    select: { id: true, name: true, color: true },
  });
}
