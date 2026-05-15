import prisma from '../../../../../../config/prisma_client';

export function findCase(id: string, workspaceId: string) {
  return prisma.cases.findFirst({
    where: {
      id,
      workspace_id: workspaceId,
    },
    select: {
      id: true,
      status: true,
      archived: true,
      created_by_user_id: true,
    },
  });
}

export async function archiveCase(id: string): Promise<void> {
  await prisma.cases.update({
    where: { id },
    data: { archived: true },
    select: { id: true },
  });
}