import { generateToken } from '../../../../../../infrastructure';
import { LoginGoogleResponse } from '../domain/callback.payload';
import { createFromGoogle, getByEmailGoogle } from '../../shared/data/shared.repository';
import { GoogleOAuthProfile } from '../../../../../../types/passport';
import { AUTH_MESSAGES } from '../../../../../../constants';

export async function callbackService(profile: GoogleOAuthProfile): Promise<LoginGoogleResponse> {
  const rawEmail = profile?.emails?.[0]?.value ?? profile?._json?.email ?? undefined;
  const email = rawEmail?.trim().toLowerCase();

  if (!email) throw new Error(AUTH_MESSAGES.GOOGLE_PROFILE_EMAIL_MISSING_ERROR);

  const firstName = profile?.name?.givenName ?? profile?._json?.given_name ?? '';
  const lastName = profile?.name?.familyName ?? profile?._json?.family_name ?? '';
  const profileImage = profile?.photos?.[0]?.value ?? profile?._json?.picture ?? '';

  let user = await getByEmailGoogle(email);
  let isNewUser = false;

  if (!user) {
    user = await createFromGoogle({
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
