import prisma from '../../../../../../config/prisma_client';
import { OnboardingUpdateRequest } from '../domain/onboarding_update.payload';

export async function findLawyerById(userId: string) {
  return prisma.users.findFirst({
    where: {
      id: userId,
    },
    select: {
      id: true,
    },
  });
}

function removeUndefinedFields<T extends Record<string, unknown>>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, value]) => value !== undefined),
  ) as Partial<T>;
}

function prepareLawyerDetailsUpdate(request: OnboardingUpdateRequest) {
  const requiredFields = {
    license_number: request.license_number || '',
    specialty: 'General',
    linkedin: request.linkedin || '',
    biography: request.biography || '',
    experience: request.experience || 0,
  };

  const optionalFields = removeUndefinedFields({
    address: request.address,
  });

  return {
    ...requiredFields,
    ...optionalFields,
  };
}

function prepareLocationUpdate(request: OnboardingUpdateRequest) {
  // Only create location data if both latitude and longitude are provided
  if (
    request.location_lat !== undefined &&
    request.location_lat !== null &&
    request.location_lng !== undefined &&
    request.location_lng !== null
  ) {
    return {
      latitude: request.location_lat,
      longitude: request.location_lng,
      // Set default values for required fields in locations table
      country: 'Peru',
      state: '',
      city: '',
      full_address: request.address || null,
    };
  }
  return null;
}

function prepareUserUpdate(request: OnboardingUpdateRequest, profile_image: string | undefined) {
  return removeUndefinedFields({
    phone: request.phone,
    profile_image: profile_image,
    onboarding_completed: true,
  });
}

export async function updateLawyerProfile(
  userId: string,
  request: OnboardingUpdateRequest,
  profile_image: string | undefined,
) {
  const userUpdateData = prepareUserUpdate(request, profile_image);
  const lawyerDetailsUpdateData = prepareLawyerDetailsUpdate(request);
  const locationUpdateData = prepareLocationUpdate(request);

  // Update user and user_details
  await prisma.users.update({
    where: { id: userId },
    data: {
      ...userUpdateData,
      user_details: {
        upsert: {
          create: lawyerDetailsUpdateData,
          update: lawyerDetailsUpdateData,
        },
      },
    },
  });

  // Handle location update separately if location data is provided
  if (locationUpdateData) {
    await prisma.user_details.update({
      where: { user_id: userId },
      data: {
        locations: {
          upsert: {
            create: locationUpdateData,
            update: locationUpdateData,
          },
        },
      },
    });
  }
}
