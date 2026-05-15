import { TemporaryRequestUser } from '../domain/request.payload';
import { redisClient } from '../../../../../../config';
import { TEMP_CODE_KEY, TEMP_USER_KEY } from '../../../../utils';

export async function createTemporaryUser(
  data: TemporaryRequestUser,
  code: string,
): Promise<boolean> {
  const normalizedEmail = data.email.trim().toLowerCase();

  const codePayload = JSON.stringify({
    email: normalizedEmail,
    code,
  });

  const userPayload = JSON.stringify({
    first_name: data.first_name,
    last_name: data.last_name,
    email: normalizedEmail,
    password: data.password,
  });

  const codeResult = await redisClient.set(TEMP_CODE_KEY(normalizedEmail), codePayload, {
    EX: 15 * 60,
    NX: true,
  });

  if (codeResult !== 'OK') {
    return false;
  }

  await redisClient.set(TEMP_USER_KEY(normalizedEmail), userPayload, {
    EX: 60 * 60 * 24,
  });

  return true;
}