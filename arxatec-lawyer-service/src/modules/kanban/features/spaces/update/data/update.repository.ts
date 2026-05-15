import prisma from '../../../../../../config/prisma_client';

interface UpdateSpaceInput {
  id: string;
  workspace_id: string;
  name?: string;
  icon?: string;
}

export async function findSpaceById(id: string, workspaceId: string) {
  return prisma.spaces.findFirst({
    where: { id, workspace_id: workspaceId },
    select: { id: true, name: true, icon: true },
  });
}

export async function updateSpace(data: UpdateSpaceInput) {
  return prisma.spaces.updateMany({
    where: { id: data.id, workspace_id: data.workspace_id },
    data: {
      name: data.name?.trim(),
      icon: data.icon?.trim(),
    },
  });
}
