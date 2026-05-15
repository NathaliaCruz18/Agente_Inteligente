import { UserGender } from '../../../../../../types';

export interface UserUpdate {
  first_name?: string;
  last_name?: string;
  phone?: string;
  profile_image?: string | null;
}

export interface UserDetailsUpdate {
  gender?: UserGender;
  birth_date?: Date;
  biography?: string | null;
  license_number?: string | null;
  linkedin?: string | null;
  specialty?: string | null;
  experience?: number | null;
  address?: string | null;
}
