import prisma from '../../../../../../config/prisma_client';
import { PreferencesUpdate } from '../domain/update.types';

function removeUndefinedFields<T extends Record<string, unknown>>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, value]) => value !== undefined),
  ) as Partial<T>;
}

export async function updatePreferencesRepository(userId: string, preferences: PreferencesUpdate) {
  const updateData = removeUndefinedFields({
    country: preferences.country ?? 'PE',
    theme: preferences.theme ?? 'system',
    timezone: preferences.timezone ?? null,
  });

  return prisma.preferences.upsert({
    where: { user_id: userId },
    update: updateData,
    create: {
      user_id: userId,
      country: preferences.country ?? 'PE',
      theme: preferences.theme ?? 'system',
      timezone: preferences.timezone ?? null,
    },
    select: {
      id: true,
      user_id: true,
      country: true,
      theme: true,
      timezone: true,
    },
  });
}
