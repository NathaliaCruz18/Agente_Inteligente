import { UserGender, UserStatus } from '../../../../../../types';

export type GetResponse = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  birth_date: Date | null;
  gender: UserGender;
  status: UserStatus;
  profile_image?: string;
  creation_timestamp?: Date;
  onboarding_completed: boolean;
  has_seen_demo: boolean;
};
