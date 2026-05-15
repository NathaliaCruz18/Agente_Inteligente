import prisma from '../../../../../../config/prisma_client';
import { USER_GENDER } from '../../../../../../types';
import { UserDetailsUpdate, UserUpdate } from '../domain/update.type';
import { toPrismaGender } from '../../../../../../infrastructure';

function removeUndefinedFields<T extends Record<string, unknown>>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, value]) => value !== undefined),
  ) as Partial<T>;
}

export async function updateUserProfile(
  userId: string,
  root: UserUpdate,
  details?: UserDetailsUpdate,
  location?: {
    location_lat?: number | null;
    location_lng?: number | null;
    full_address?: string | null;
  },
) {
  const shouldUpsertDetails =
    (details !== undefined && Object.values(details).some((value) => value !== undefined)) ||
    location?.location_lat !== undefined ||
    location?.location_lng !== undefined ||
    location?.full_address !== undefined;

  const canUpsertLocation =
    location?.location_lat !== undefined &&
    location?.location_lat !== null &&
    location?.location_lng !== undefined &&
    location?.location_lng !== null;

  const shouldDeleteLocation =
    location !== undefined &&
    location?.location_lat == null &&
    location?.location_lng == null;

  const detailsUpdate = {
    ...removeUndefinedFields({
      ...(details?.gender !== undefined && { gender: toPrismaGender(details.gender) }),
      birth_date: details?.birth_date,
      biography: details?.biography,
      license_number: details?.license_number,
      linkedin: details?.linkedin,
      specialty: details?.specialty,
      experience: details?.experience,
      address: details?.address,
    }),
    ...(shouldDeleteLocation ? { locations: { delete: true } } : {}),
    ...(canUpsertLocation
      ? {
          locations: {
            upsert: {
              create: {
                latitude: location!.location_lat!,
                longitude: location!.location_lng!,
                country: 'Peru',
                state: '',
                city: '',
                ...(location?.full_address !== undefined
                  ? { full_address: location.full_address }
                  : {}),
              },
              update: {
                latitude: location!.location_lat!,
                longitude: location!.location_lng!,
                ...(location?.full_address !== undefined
                  ? { full_address: location.full_address }
                  : {}),
              },
            },
          },
        }
      : {}),
  };

  const detailsCreate = removeUndefinedFields({
    gender: toPrismaGender(details?.gender ?? USER_GENDER.UNSPECIFIED),
    birth_date: details?.birth_date ?? null,
    biography: details?.biography,
    license_number: details?.license_number,
    linkedin: details?.linkedin,
    specialty: details?.specialty,
    experience: details?.experience,
    address: details?.address,
    ...(canUpsertLocation
      ? {
          locations: {
            create: {
              latitude: location!.location_lat!,
              longitude: location!.location_lng!,
              country: 'Peru',
              state: '',
              city: '',
              ...(location?.full_address !== undefined
                ? { full_address: location.full_address }
                : {}),
            },
          },
        }
      : {}),
  });

  return prisma.users.update({
    where: { id: userId },
    data: {
      ...root,
      ...(shouldUpsertDetails
        ? {
            user_details: {
              upsert: {
                update: detailsUpdate,
                create: detailsCreate,
              },
            },
          }
        : {}),
    },
    select: {
      id: true,
      first_name: true,
      last_name: true,
      email: true,
      user_details: { select: { gender: true, birth_date: true } },
    },
  });
}

export async function getUserStatus(userId: string) {
  return prisma.users.findUniqueOrThrow({
    where: { id: userId },
    select: { status: true },
  });
}

export async function getUserProfileImage(userId: string) {
  return prisma.users.findUnique({
    where: { id: userId },
    select: { profile_image: true },
  });
}
