import prisma from '../../../../../../config/prisma_client';

type Filters = {
  search?: string;
};

const buildWhere = (userId: string, filters: Filters) => {
  return {
    members: {
      some: {
        user_id: userId,
      },
    },
    ...(filters.search && {
      name: { contains: filters.search, mode: 'insensitive' as const },
    }),
  };
};

export function findWorkspaces(userId: string, filters: Filters) {
  return prisma.workspaces.findMany({
    where: buildWhere(userId, filters),
    orderBy: { created_at: 'desc' },
    select: {
      id: true,
      public_id: true,
      name: true,
      avatar: true,
      created_at: true,
      updated_at: true,

      _count: {
        select: {
          members: true,
        },
      },

      members: {
        where: {
          user_id: userId,
        },
        select: {
          role: true,
        },
      },
    },
  });
}
