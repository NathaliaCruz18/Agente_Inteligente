import { generateToken } from '../../../../../infrastructure';
import { AppError } from '../../../../../utils';
import { AUTH_MESSAGES, HttpStatusCodes } from '../../../../../constants';
import { EmailLoginResponse, EmailLoginRequest } from '../domain/email_login.payload';
import { USER_STATUS } from '../../../../../types';
import bcrypt from 'bcrypt';
import { getUserByEmail } from '../../../shared';

export async function emailLoginService(data: EmailLoginRequest): Promise<EmailLoginResponse> {
  const user = await getUserByEmail(data.email);
  if (!user) {
    throw new AppError(AUTH_MESSAGES.USER_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  const isPasswordValid = await bcrypt.compare(data.password, user.password);

  if (!isPasswordValid) {
    throw new AppError(AUTH_MESSAGES.INVALID_CREDENTIALS_ERROR, HttpStatusCodes.UNAUTHORIZED.code);
  }

  if (user.status !== USER_STATUS.ACTIVE) {
    throw new AppError(AUTH_MESSAGES.USER_NOT_VERIFIED_ERROR, HttpStatusCodes.UNAUTHORIZED.code);
  }

  const token = generateToken({
    id: user.id,
    email: user.email,
  });

  return {
    user: {
      id: user.id,
      name: user.first_name + ' ' + user.last_name,
      email: user.email,
      onboarding_completed: user.onboarding_completed ?? false,
      has_seen_demo: user.has_seen_demo ?? false,
      creation_timestamp: user.creation_timestamp,
      profile_image: user.profile_image,
    },
    token,
  };
}
