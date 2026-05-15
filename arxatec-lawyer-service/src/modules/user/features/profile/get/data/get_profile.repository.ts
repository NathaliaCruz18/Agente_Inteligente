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
      status: true,
      profile_image: true,
      creation_timestamp: true,
      onboarding_completed: true,
      has_seen_demo: true,
      user_details: { select: { gender: true, birth_date: true } },
    },
  });
}
