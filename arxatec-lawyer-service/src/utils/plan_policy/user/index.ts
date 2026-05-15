import { AppError } from '../../../utils';
import { HttpStatusCodes, PLANS_MIDDLEWARE_MESSAGES } from '../../../constants';

interface AssertMaxUsersLimitInput {
  currentUsers: number;
  pendingInvitations?: number;
  maxUsers: number;
}

export function assertMaxUsersLimit({
  currentUsers,
  pendingInvitations = 0,
  maxUsers,
}: AssertMaxUsersLimitInput): void {
  if (maxUsers < 0) return;

  const reservedUsers = currentUsers + pendingInvitations;

  if (reservedUsers >= maxUsers) {
    throw new AppError(
      PLANS_MIDDLEWARE_MESSAGES.PLAN_USER_LIMIT_REACHED_ERROR,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }
}
