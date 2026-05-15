import { AppError } from '../../../../../../utils';
import { AUTH_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { VerifyCodeRequest, VerifyCodeResponse } from '../domain/verify_code.payload';
import {
  createUser,
  getTemporaryCode,
  getTemporaryUser,
  removeTemporaryUser,
} from '../data/verify_code.repository';

type TemporaryCodePayload = {
  email: string;
  code: string;
};

type TemporaryUserPayload = {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
};

export async function verifyCodeService(data: VerifyCodeRequest): Promise<VerifyCodeResponse> {
  const normalizedEmail = data.email.trim().toLowerCase();

  const storedCode = await getTemporaryCode(normalizedEmail);
  const userData = await getTemporaryUser(normalizedEmail);

  if (!storedCode || !userData) {
    throw new AppError(
      AUTH_MESSAGES.CODE_EXPIRED_OR_NOT_FOUND_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  let parsedCode: TemporaryCodePayload | null = null;
  let parsedUser: TemporaryUserPayload | null = null;

  try {
    parsedCode = JSON.parse(storedCode) as TemporaryCodePayload;
    parsedUser = JSON.parse(userData) as TemporaryUserPayload;
  } catch {
    await removeTemporaryUser(normalizedEmail);
    throw new AppError(AUTH_MESSAGES.CODE_INVALID_ERROR, HttpStatusCodes.BAD_REQUEST.code);
  }

  if (
    !parsedCode?.email ||
    parsedCode.email.trim().toLowerCase() !== normalizedEmail ||
    !parsedCode.code ||
    parsedCode.code !== data.code
  ) {
    // No se limpian datos temporales aquí para permitir reintentos
    throw new AppError(AUTH_MESSAGES.CODE_INVALID_ERROR, HttpStatusCodes.UNAUTHORIZED.code);
  }
  if (
    !parsedUser?.email ||
    parsedUser.email.trim().toLowerCase() !== normalizedEmail ||
    !parsedUser.first_name ||
    !parsedUser.last_name ||
    !parsedUser.password
  ) {
    await removeTemporaryUser(normalizedEmail);
    throw new AppError(AUTH_MESSAGES.CODE_DATA_INVALID_ERROR, HttpStatusCodes.BAD_REQUEST.code);
  }

  try {
    await createUser({
      first_name: parsedUser.first_name,
      last_name: parsedUser.last_name,
      email: parsedUser.email,
      password: parsedUser.password,
    });
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'code' in err && err.code === 'P2002') {
      throw new AppError(AUTH_MESSAGES.EMAIL_ALREADY_IN_USE_ERROR, HttpStatusCodes.CONFLICT.code);
    }

    throw err;
  }

  await removeTemporaryUser(normalizedEmail);

  return {
    message: AUTH_MESSAGES.USER_VERIFIED_AND_REGISTERED_SUCCESSFULLY,
  };
}