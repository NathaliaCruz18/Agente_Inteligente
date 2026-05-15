import { markDemoSeenById } from '../data/mark_demo_seen.repository';
import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, USER_MESSAGES } from '../../../../../../constants';

export async function markDemoSeenService(userId: string) {
  try {
    await markDemoSeenById(userId);
  } catch {
    throw new AppError(USER_MESSAGES.USER_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }
}
