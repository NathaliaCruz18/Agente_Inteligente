import { getUserById } from '../data/me.repository';

export async function meService(userId: string) {
  return await getUserById(userId);
}
