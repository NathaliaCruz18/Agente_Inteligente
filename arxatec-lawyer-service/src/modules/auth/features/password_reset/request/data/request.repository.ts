import { redisClient } from '../../../../../../config/redis';
import { TEMP_PASSWORD_RESET_CODE_KEY } from '../../../../utils';

export async function createTemporaryCode(email: string, code: string): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  const payload = JSON.stringify({ email: normalizedEmail, code });

  await redisClient.set(TEMP_PASSWORD_RESET_CODE_KEY(normalizedEmail), payload, {
    EX: 15 * 60,
  });
}
