export interface GetPreferencesResponse {
  id: string;
  user_id: string;
  country: string;
  theme: string;
  timezone: string | null;
}
