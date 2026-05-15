// @ts-ignore
import type { Express } from 'express';
import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, LAWYER_MESSAGES } from '../../../../../../constants';
import { findLawyerById, updateLawyerProfile } from '../data/onboarding_update.repository';
import { OnboardingUpdateRequest } from '../domain/onboarding_update.payload';
import { uploadFile } from '../../../../../../infrastructure';

export async function onboardingUpdateService(
  lawyerId: string,
  request: OnboardingUpdateRequest,
  profileImage: Express.Multer.File | undefined,
) {
  let profile_image: string | undefined;

  if (profileImage) {
    const uploaded = await uploadFile(profileImage, 'public/lawyers/avatars');
    profile_image = uploaded.url;
  }

  const exists = await findLawyerById(lawyerId);
  if (!exists)
    throw new AppError(LAWYER_MESSAGES.LAWYER_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);

  await updateLawyerProfile(lawyerId, request, profile_image);
}
