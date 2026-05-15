// @ts-ignore
import type { Express } from 'express';
import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, USER_MESSAGES } from '../../../../../../constants';
import type { UpdateRequest, UpdateResponse } from '../domain/update.payload';
import { updateUserProfile, getUserProfileImage, getUserStatus } from '../data/update.repository';
import { AuthUser, USER_GENDER, USER_STATUS } from '../../../../../../types';
import { UserDetailsUpdate, UserUpdate } from '../domain/update.type';
import { deleteFile, uploadFile } from '../../../../../../infrastructure';

export async function updateService(
  updateRequest: UpdateRequest,
  user: AuthUser,
  profileImage: Express.Multer.File | undefined,
): Promise<UpdateResponse> {
  const dbUser = await getUserStatus(user.id);
  if (dbUser.status !== USER_STATUS.ACTIVE) {
    throw new AppError(
      USER_MESSAGES.INACTIVE_USER_CANNOT_EDIT_PROFILE_ERROR,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  const root: UserUpdate = {};
  const details: UserDetailsUpdate = {};

  if (updateRequest.first_name !== undefined) root.first_name = updateRequest.first_name;
  if (updateRequest.last_name !== undefined) root.last_name = updateRequest.last_name;
  if (updateRequest.phone !== undefined) root.phone = updateRequest.phone;
  if (updateRequest.birth_date !== undefined) details.birth_date = updateRequest.birth_date;
  if (updateRequest.gender !== undefined) details.gender = updateRequest.gender;

  details.biography = updateRequest.biography ?? null;
  details.license_number = updateRequest.license_number ?? null;
  details.linkedin = updateRequest.linkedin ?? null;
  details.specialty = updateRequest.specialty ?? updateRequest.speciality ?? null;
  details.experience = updateRequest.experience ?? null;
  details.address = updateRequest.address ?? null;

  const shouldRemoveProfileImage = updateRequest.remove_profile_image === true && !profileImage;

  if (profileImage || shouldRemoveProfileImage) {
    const current = await getUserProfileImage(user.id);
    const existingUrl = current?.profile_image ?? undefined;

    if (existingUrl) {
      const oldKey = existingUrl.split('.amazonaws.com/')[1];
      if (oldKey) await deleteFile(oldKey);
    }

    if (profileImage) {
      const uploaded = await uploadFile(profileImage, 'public/lawyers/avatars');
      root.profile_image = uploaded.url;
    } else {
      root.profile_image = null;
    }
  }

  const updated = await updateUserProfile(user.id, root, details, {
    location_lat: updateRequest.location_lat ?? null,
    location_lng: updateRequest.location_lng ?? null,
    full_address: updateRequest.address ?? null,
  });

  return {
    id: updated.id,
    first_name: updated.first_name,
    last_name: updated.last_name,
    email: updated.email,
    user_details: {
      gender: updated.user_details?.gender ?? USER_GENDER.UNSPECIFIED,
      birth_date: updated.user_details?.birth_date ?? null,
    },
  };
}
