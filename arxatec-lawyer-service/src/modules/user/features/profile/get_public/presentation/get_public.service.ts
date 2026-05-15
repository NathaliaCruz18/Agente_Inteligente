import { getUserById } from '../data/get_public.repository';
import { GetPublicResponse} from '../domain/get_public.payload';
import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, USER_MESSAGES } from '../../../../../../constants';

export async function getService(userId: string): Promise<GetPublicResponse> {
  const profile = await getUserById(userId);
  if (!profile)
    throw new AppError(USER_MESSAGES.USER_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);

  return {
    id: profile.id,
    first_name: profile.first_name,
    last_name: profile.last_name,
    email: profile.email,
    phone: profile.phone ?? null,
    profile_image: profile.profile_image ?? undefined,
    linkedin: profile.user_details?.linkedin ?? undefined,
    biography: profile.user_details?.biography ?? undefined,
    specialty: profile.user_details?.specialty ?? undefined,
    locations: {
      latitude: profile.user_details?.locations?.latitude ?? undefined,
      longitude: profile.user_details?.locations?.longitude ?? undefined,
      full_address: profile.user_details?.locations?.full_address ?? undefined,
    },
  };
}
