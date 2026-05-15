import { getAllProfileRepository } from '../data/get_all.repository';
import { GetAllProfileResponse } from '../domain/get_all.types';
import { AppError } from '../../../../../../utils';
import { HttpStatusCodes } from '../../../../../../constants';

export async function getAllProfileService(userId: string): Promise<GetAllProfileResponse> {
  const user = await getAllProfileRepository(userId);

  if (!user) {
    throw new AppError('USER_NOT_FOUND', HttpStatusCodes.NOT_FOUND.code);
  }

  return {
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
    phone: user.phone,
    gender: user.user_details?.gender || null,
    biography: user.user_details?.biography || null,
    license_number: user.user_details?.license_number || null,
    linkedin: user.user_details?.linkedin || null,
    address: user.user_details?.address || null,
    latitude: user.user_details?.locations?.latitude || null,
    longitude: user.user_details?.locations?.longitude || null,
    specialty: user.user_details?.specialty || null,
    experience: user.user_details?.experience || null,
    birth_date: user.user_details?.birth_date || null,
    profile_image: user.profile_image,
  };
}
