import prisma from '../../../../../../config/prisma_client';

export async function getAllProfileRepository(userId: string) {
  return await prisma.users.findUnique({
    where: {
      id: userId,
    },
    select: {
      first_name: true,
      last_name: true,
      email: true,
      phone: true,
      profile_image: true,
      user_details: {
        select: {
          gender: true,
          biography: true,
          license_number: true,
          linkedin: true,
          address: true,
          specialty: true,
          experience: true,
          birth_date: true,
          locations: {
            select: {
              latitude: true,
              longitude: true,
            },
          },
        },
      },
    },
  });
}
