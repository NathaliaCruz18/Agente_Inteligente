import prisma from '../../../../config/prisma_client';
import { User, UserStatus } from '../../../../types';

export async function getUserByEmail(email: string): Promise<User | null> {
  const normalizedEmail = email.trim().toLowerCase();

  const userData = await prisma.users.findUnique({
    where: { email: normalizedEmail },
    select: {
      id: true,
      first_name: true,
      last_name: true,
      email: true,
      password: true,
      status: true,
      creation_timestamp: true,
      profile_image: true,
      onboarding_completed: true,
      has_seen_demo: true,
    },
  });

  if (!userData) return null;

  return {
    id: userData.id,
    first_name: userData.first_name,
    last_name: userData.last_name,
    email: userData.email,
    password: userData.password,
    status: userData.status as UserStatus,
    creation_timestamp: userData.creation_timestamp ?? undefined,
    profile_image: userData.profile_image ?? undefined,
    onboarding_completed: userData.onboarding_completed ?? false,
    has_seen_demo: userData.has_seen_demo ?? false,
  };
}
