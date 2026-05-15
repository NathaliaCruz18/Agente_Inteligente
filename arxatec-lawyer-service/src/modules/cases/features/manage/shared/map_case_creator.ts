import { CaseCreator } from '../../../../../types';

type UserRow = {
  first_name: string;
  last_name: string;
  profile_image: string | null;
};

export function mapCaseCreator(user: UserRow | null | undefined): CaseCreator | null {
  if (!user) return null;
  const full_name = [user.first_name, user.last_name].filter(Boolean).join(' ').trim() || null;
  return {
    full_name,
    avatar: user.profile_image ?? null,
  };
}
