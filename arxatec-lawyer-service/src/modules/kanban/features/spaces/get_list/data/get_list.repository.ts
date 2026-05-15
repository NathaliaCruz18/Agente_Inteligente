import prisma from '../../../../../../config/prisma_client';

export function countByWorkspace(workspaceId: string, search?: string) {
  return prisma.spaces.count({
    where: {
      workspace_id: workspaceId,
      ...(search
        ? {
            name: { contains: search, mode: 'insensitive' },
          }
        : {}),
    },
  });
}

export function findManyByWorkspace(workspaceId: string, skip: number, take?: number, search?: string) {
  return prisma.spaces.findMany({
    where: {
      workspace_id: workspaceId,
      ...(search
        ? {
            name: { contains: search, mode: 'insensitive' },
          }
        : {}),
    },
    orderBy: { created_at: 'desc' },
    skip,
    take: take ?? undefined,
    select: {
      id: true,
      name: true,
      icon: true,
      created_at: true,
      updated_at: true,
    },
  });
}
