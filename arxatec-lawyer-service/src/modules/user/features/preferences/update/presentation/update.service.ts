import { UpdatePreferencesRequest, UpdatePreferencesResponse } from '../domain/update.payload';
import { updatePreferencesRepository } from '../data/update.repository';

export async function updatePreferencesService(
  userId: string,
  updateRequest: UpdatePreferencesRequest,
): Promise<UpdatePreferencesResponse> {
  const updated = await updatePreferencesRepository(userId, updateRequest);

  return {
    id: updated.id,
    user_id: updated.user_id,
    country: updated.country,
    theme: updated.theme,
    timezone: updated.timezone,
  };
}
