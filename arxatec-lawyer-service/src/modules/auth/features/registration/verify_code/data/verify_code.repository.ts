import prisma from '../../../../../../config/prisma_client';
import { redisClient } from '../../../../../../config';
import { TEMP_CODE_KEY, TEMP_USER_KEY } from '../../../../utils';
import { COUNTRY, THEME, User, USER_STATUS } from '../../../../../../types';

export interface CreateVerifiedUserInput {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
}

export async function createUser(data: CreateVerifiedUserInput): Promise<User> {
  const normalizedEmail = data.email.trim().toLowerCase();

  const created = await prisma.$transaction(async (tx) => {
    const user = await tx.users.create({
      data: {
        first_name: data.first_name,
        last_name: data.last_name,
        email: normalizedEmail,
        password: data.password,
        status: USER_STATUS.ACTIVE,
      },
    });

    await tx.user_details.create({
      data: { user_id: user.id },
    });

    await tx.preferences.create({
      data: { user_id: user.id, country: COUNTRY.PE, theme: THEME.SYSTEM },
    });

    return user;
  });

  return {
    id: created.id,
    first_name: created.first_name,
    last_name: created.last_name,
    email: created.email,
    password: created.password,
    status: created.status,
    creation_timestamp: created.creation_timestamp ?? undefined,
  };
}

export async function getTemporaryCode(email: string): Promise<string | null> {
  return await redisClient.get(TEMP_CODE_KEY(email));
}

export async function getTemporaryUser(email: string): Promise<string | null> {
  return await redisClient.get(TEMP_USER_KEY(email));
}

export async function removeTemporaryUser(email: string): Promise<void> {
  await redisClient.del(TEMP_CODE_KEY(email));
  await redisClient.del(TEMP_USER_KEY(email));
}