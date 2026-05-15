import { AuthUser } from '../../../../../types';

export interface LoginUser extends AuthUser {
  creation_timestamp?: Date;
  profile_image?: string;
  onboarding_completed?: boolean;
  has_seen_demo?: boolean;
}
