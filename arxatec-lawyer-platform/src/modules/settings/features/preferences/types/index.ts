import type { Country, Theme } from "@/types/user";
import type { PreferencesFormSchemaType } from "../schemas";

export interface GetPreferencesResponse {
  id: string;
  user_id: string;
  country: Country;
  theme: Theme;
  timezone: string | null;
}

export type PreferencesFormValues = PreferencesFormSchemaType;

/** Body for PATCH /users/preferences */
export interface UpdatePreferencesRequest {
  country?: Country;
  theme?: Theme;
  timezone?: string | null;
}
