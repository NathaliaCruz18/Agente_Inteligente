import { redisClient } from '../../../../../../config';
import { TEMP_CODE_KEY, TEMP_USER_KEY } from '../../../../utils';

export async function getTemporaryUser(email: string): Promise<string | null> {
  return await redisClient.get(TEMP_USER_KEY(email));
}

export async function createTemporaryCode(email: string, code: string): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  const payload = JSON.stringify({ email: normalizedEmail, code });

  await redisClient.set(TEMP_CODE_KEY(normalizedEmail), payload, {
    EX: 15 * 60,
  });
}