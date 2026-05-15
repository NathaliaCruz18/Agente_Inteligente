import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, PLANS_MESSAGES } from '../../../../../../constants';
import { deletePlan, findPlanById, hasSubscriptions } from '../data/delete.repository';

export async function deleteService(id: string) {
  const plan = await findPlanById(id);
  if (!plan) {
    throw new AppError(
      PLANS_MESSAGES.PLAN_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  const subscriptionsCount = await hasSubscriptions(id);
  if (subscriptionsCount) {
    throw new AppError(
      PLANS_MESSAGES.PLAN_HAS_SUBSCRIPTIONS_ERROR,
      HttpStatusCodes.CONFLICT.code,
    );
  }

  await deletePlan(id);
}
