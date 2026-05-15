import { AUTH_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import {
  getTemporaryCode,
  removeTemporaryCode,
  incrementAttempts,
  resetAttempts,
  getCodeTTLSeconds,
  syncAttemptsTTL,
} from '../data/verify_code.repository';
import { VerifyCodeRequest, VerifyCodeResponse } from '../domain/verify_code.payload';

const MAX_ATTEMPTS = 5;

export async function verifyCodeService(data: VerifyCodeRequest): Promise<VerifyCodeResponse> {
  const email = data.email.trim().toLowerCase();

  const codeTtl = await getCodeTTLSeconds(email);
  if (codeTtl !== null && codeTtl > 0) {
    await syncAttemptsTTL(email, codeTtl);
  }

  const attempts = await incrementAttempts(email);
  if (attempts > MAX_ATTEMPTS) {
    await removeTemporaryCode(email);
    await resetAttempts(email);
    throw new AppError(AUTH_MESSAGES.MAX_ATTEMPTS_ERROR, HttpStatusCodes.BAD_REQUEST.code);
  }

  const stored = await getTemporaryCode(email);
  if (!stored) {
    throw new AppError(
      AUTH_MESSAGES.CODE_EXPIRED_OR_NOT_FOUND_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  let parsed: { email: string; code: string } | null = null;
  try {
    parsed = JSON.parse(stored);
  } catch {
    await removeTemporaryCode(email);
    await resetAttempts(email);
    throw new AppError(AUTH_MESSAGES.CODE_INVALID_ERROR, HttpStatusCodes.BAD_REQUEST.code);
  }

  if (!parsed?.code || parsed.code !== data.code) {
    throw new AppError(AUTH_MESSAGES.CODE_INVALID_ERROR, HttpStatusCodes.BAD_REQUEST.code);
  }

  await removeTemporaryCode(email);
  await resetAttempts(email);

  return { message: AUTH_MESSAGES.CODE_VERIFICATION_CORRECT_SUCCESSFULLY };
}
