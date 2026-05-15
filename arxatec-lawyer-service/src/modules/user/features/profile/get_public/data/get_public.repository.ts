import prisma from '../../../../../../config/prisma_client';

export async function getUserById(id: string) {
  return prisma.users.findUnique({
    where: { id },
    select: {
      id: true,
      first_name: true,
      last_name: true,
      email: true,
      phone: true,
      profile_image: true,
      creation_timestamp: true,
      user_details: { select: {  linkedin: true, biography: true, specialty: true, locations: {
        select: {
          latitude: true,
          longitude: true,
          full_address: true,
        }
      } } },
    },
  });
}
