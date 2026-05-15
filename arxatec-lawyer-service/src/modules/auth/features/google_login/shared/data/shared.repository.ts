import prisma from '../../../../../../config/prisma_client';
import { COUNTRY, THEME, User } from '../../../../../../types';
import bcrypt from 'bcrypt';
import crypto from 'crypto';

export async function getByEmailGoogle(email: string): Promise<User | null> {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await prisma.users.findUnique({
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
    },
  });

  if (!user) return null;

  return {
    id: user.id,
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
    password: user.password,
    status: user.status,
    creation_timestamp: user.creation_timestamp ?? undefined,
    profile_image: user.profile_image ?? undefined,
    onboarding_completed: user.onboarding_completed ?? false,
  };
}

export async function createFromGoogle(userData: {
  email: string;
  firstName: string;
  lastName: string;
  profileImage: string;
}): Promise<User> {
  // Password dummy for compliance with schema; user is considered "google"
  const randomPassword = crypto.randomBytes(24).toString('hex');
  const hashed = await bcrypt.hash(randomPassword, 10);

  const newUser = await prisma.users.create({
    data: {
      email: userData.email,
      first_name: userData.firstName,
      last_name: userData.lastName,
      password: hashed,
      status: 'active',
      profile_image: userData.profileImage,
    },
    select: {
      id: true,
      first_name: true,
      last_name: true,
      email: true,
      password: true,
      status: true,
      creation_timestamp: true,
      profile_image: true,
    },
  });
  await prisma.user_details.create({
    data: {
      user_id: newUser.id,
      gender: 'unspecified',
      birth_date: null,
    },
  });
  await prisma.preferences.create({
    data: { user_id: newUser.id, country: COUNTRY.PE, theme: THEME.SYSTEM },
  });

  return {
    id: newUser.id,
    first_name: newUser.first_name,
    last_name: newUser.last_name,
    email: newUser.email,
    password: newUser.password,
    status: newUser.status,
    creation_timestamp: newUser.creation_timestamp ?? undefined,
    profile_image: newUser.profile_image ?? undefined,
  };
}
