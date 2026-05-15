import prisma from '../../../../../../config/prisma_client';

export async function deleteSpaceById(workspaceId: string, spaceId: string) {
  return prisma.spaces.deleteMany({
    where: { id: spaceId, workspace_id: workspaceId },
  });
}
