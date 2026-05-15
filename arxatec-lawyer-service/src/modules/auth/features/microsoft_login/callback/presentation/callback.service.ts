import { generateToken } from '../../../../../../infrastructure';
import { LoginMicrosoftResponse } from '../domain/callback.payload';
import { createFromMicrosoft, getByEmailMicrosoft } from '../../shared/data/shared.repository';
import { MicrosoftOAuthProfile } from '../../../../../../types/passport';
import { AUTH_MESSAGES } from '../../../../../../constants';

function resolveMicrosoftEmail(profile: MicrosoftOAuthProfile): string | undefined {
  const fromEmails = profile.emails?.[0]?.value?.trim().toLowerCase();
  if (fromEmails) return fromEmails;

  const mail = profile._json?.mail?.trim().toLowerCase();
  if (mail) return mail;

  const userPrincipalName = profile.userPrincipalName?.trim().toLowerCase();
  if (userPrincipalName && userPrincipalName.includes('@')) {
    return userPrincipalName;
  }

  const jsonUserPrincipalName = profile._json?.userPrincipalName?.trim().toLowerCase();
  if (jsonUserPrincipalName && jsonUserPrincipalName.includes('@')) {
    return jsonUserPrincipalName;
  }

  return undefined;
}

export async function callbackService(
  profile: MicrosoftOAuthProfile,
): Promise<LoginMicrosoftResponse> {
  const email = resolveMicrosoftEmail(profile);

  if (!email) {
    throw new Error(AUTH_MESSAGES.MICROSOFT_PROFILE_EMAIL_MISSING_ERROR);
  }

  const firstName = profile.name?.givenName ?? profile._json?.givenName ?? '';
  const lastName = profile.name?.familyName ?? profile._json?.surname ?? '';
  const profileImage = '';

  let user = await getByEmailMicrosoft(email);
  let isNewUser = false;

  if (!user) {
    user = await createFromMicrosoft({
      email,
      firstName,
      lastName,
      profileImage,
    });

    isNewUser = true;
  }

  const token = generateToken({
    id: user.id,
    email: user.email,
  });

  return {
    user: {
      id: user.id,
      firstName: user.first_name,
      lastName: user.last_name,
      email: user.email,
    },
    token,
    isNewUser,
  };
}