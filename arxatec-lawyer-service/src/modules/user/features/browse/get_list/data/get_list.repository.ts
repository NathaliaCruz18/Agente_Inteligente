import prisma from '../../../../../../config/prisma_client';

type Filters = { search?: string };

function buildWhere(filters: Filters) {
  const { search } = filters;
  return {
    ...(search
      ? {
          OR: [
            { first_name: { contains: search, mode: 'insensitive' as const } },
            { last_name: { contains: search, mode: 'insensitive' as const } },
            { email: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };
}

export async function countLawyers(filters: Filters) {
  return prisma.users.count({ where: buildWhere(filters) });
}

export async function findLawyers(filters: Filters, skip: number, take: number) {
  return prisma.users.findMany({
    where: buildWhere(filters),
    select: {
      id: true,
      first_name: true,
      last_name: true,
      email: true,
      phone: true,
      profile_image: true,
      user_details: {
        select: {
          license_number: true,
          specialty: true,
          experience: true,
          biography: true,
          linkedin: true,
          address: true,
          locations: {
            select: {
              latitude: true,
              longitude: true,
              full_address: true,
            },
          },
        },
      },
    },
    orderBy: { last_name: 'asc' },
    skip,
    take,
  });
}
