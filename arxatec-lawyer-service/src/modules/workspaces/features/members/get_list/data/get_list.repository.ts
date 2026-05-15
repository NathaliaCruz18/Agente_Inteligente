import prisma from '../../../../../../config/prisma_client';

export function getWorkspaceMembers(workspaceId: string, search?: string) {
  const searchTrim = search?.trim();

  return prisma.workspace_member.findMany({
    where: {
      workspace_id: workspaceId,
      ...(searchTrim
        ? {
            user: {
              user: {
                OR: [
                  { first_name: { contains: searchTrim, mode: 'insensitive' as const } },
                  { last_name: { contains: searchTrim, mode: 'insensitive' as const } },
                  { email: { contains: searchTrim, mode: 'insensitive' as const } },
                ],
              },
            },
          }
        : {}),
    },
    include: {
      user: {
        include: {
          user: {
            select: {
              id: true,
              first_name: true,
              last_name: true,
              email: true,
              profile_image: true,
            },
          },
        },
      },
    },
    orderBy: {
      created_at: 'asc',
    },
  });
}
