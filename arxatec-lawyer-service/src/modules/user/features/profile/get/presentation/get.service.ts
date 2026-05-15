import { getUserById } from '../data/get_profile.repository';
import { GetResponse } from '../domain/get_profile.payload';
import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, USER_MESSAGES } from '../../../../../../constants';
import { USER_GENDER } from '../../../../../../types';

export async function getService(userId: string): Promise<GetResponse> {
  const profile = await getUserById(userId);

  if (!profile) {
    throw new AppError(USER_MESSAGES.USER_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  const gender = (() => {
    const g = String(profile.user_details?.gender ?? '').toUpperCase();
    if (g === 'M' || g === 'MALE') return USER_GENDER.MALE;
    if (g === 'F' || g === 'FEMALE') return USER_GENDER.FEMALE;
    return USER_GENDER.UNSPECIFIED;
  })();

  return {
    id: profile.id,
    first_name: profile.first_name,
    last_name: profile.last_name,
    email: profile.email,
    phone: profile.phone ?? null,
    birth_date: profile.user_details?.birth_date ?? null,
    gender,
    profile_image: profile.profile_image ?? undefined,
    status: profile.status,
    creation_timestamp: profile.creation_timestamp ?? undefined,
    onboarding_completed: profile.onboarding_completed ?? false,
    has_seen_demo: profile.has_seen_demo ?? false,
  };
}
