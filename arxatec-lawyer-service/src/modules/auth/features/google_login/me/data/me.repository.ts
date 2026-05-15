import prisma from '../../../../../../config/prisma_client';

export async function getUserById(userId: string) {
  const user = await prisma.users.findUnique({
    where: { id: userId },
    select: {
      id: true,
      first_name: true,
      last_name: true,
      email: true,
      phone: true,
      status: true,
      creation_timestamp: true,
      profile_image: true,
      onboarding_completed: true,
      has_seen_demo: true,
      user_details: { select: { birth_date: true, gender: true } },
    },
  });

  if (!user) return null;

  return {
    id: user.id,
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
    phone: user.phone ?? null,
    profile_image: user.profile_image ?? null,
    birth_date: user.user_details?.birth_date ?? null,
    gender: user.user_details?.gender ?? null,
    status: user.status,
    creation_timestamp: user.creation_timestamp ?? null,
    onboarding_completed: user.onboarding_completed ?? false,
    has_seen_demo: user.has_seen_demo ?? false,
  };
}
