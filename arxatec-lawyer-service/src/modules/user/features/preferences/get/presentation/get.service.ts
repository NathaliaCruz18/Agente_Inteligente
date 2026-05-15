import { GetPreferencesResponse } from '../domain/get.types';
import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, USER_MESSAGES } from '../../../../../../constants';
import { getPreference } from '../data/get.repository';

export async function getService(userId: string): Promise<GetPreferencesResponse> {
  const preferences = await getPreference(userId);

  if (!preferences) {
    throw new AppError(
      USER_MESSAGES.USER_PREFERENCES_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  return {
    id: preferences.id,
    user_id: preferences.user_id,
    country: preferences.country,
    theme: preferences.theme,
    timezone: preferences.timezone,
  };
}
