import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, USER_MESSAGES } from '../../../../../../constants';
import { getUserTheme } from '../data/get_theme.repository';
import { GetThemeResponse } from '../domain/get_theme.types';

export async function getThemeService(userId: string): Promise<GetThemeResponse> {
  const preferences = await getUserTheme(userId);

  if (!preferences) {
    throw new AppError(
      USER_MESSAGES.USER_PREFERENCES_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  return { theme: preferences.theme };
}
