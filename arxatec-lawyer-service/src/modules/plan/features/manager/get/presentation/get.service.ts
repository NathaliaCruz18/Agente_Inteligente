import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, PLANS_MESSAGES } from '../../../../../../constants';
import { findPlanById } from '../data/get.repository';

export async function getService(id: string) {
  const plan = await findPlanById(id);
  if (!plan) {
    throw new AppError(
      PLANS_MESSAGES.PLAN_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  return plan;
}
