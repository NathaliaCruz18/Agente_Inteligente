import { z } from 'zod';
import { UpdatePreferencesSchema } from './update.schema';

export type UpdatePreferencesRequest = z.infer<typeof UpdatePreferencesSchema>;

export interface UpdatePreferencesResponse {
  id: string;
  user_id: string;
  country: string;
  theme: string;
  timezone: string | null;
}
