import prisma from '../../../../../../config/prisma_client';

export async function getSpaceById(id: string, workspaceId: string) {
  return prisma.spaces.findFirst({
    where: { id, workspace_id: workspaceId },
    select: { id: true, workspace_id: true },
  });
}
