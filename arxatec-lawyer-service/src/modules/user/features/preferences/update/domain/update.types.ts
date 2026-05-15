import { Country, Theme } from '../../../../../../types';

export interface PreferencesUpdate {
  country?: Country;
  theme?: Theme;
  timezone?: string | null;
}
