import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, PLANS_MESSAGES } from '../../../../../../constants';
import type { UpdatePayload } from '../domain/update.payload';
import { findPlanById, updatePlan, validatePlanCodeExists } from '../data/update.repository';

export async function updateService(id: string, payload: UpdatePayload) {
  const plan = await findPlanById(id);
  if (!plan) {
    throw new AppError(PLANS_MESSAGES.PLAN_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  if (payload.code) {
    const exists = await validatePlanCodeExists(payload.code, id);
    if (exists) {
      throw new AppError(
        PLANS_MESSAGES.PLAN_CODE_ALREADY_EXISTS_ERROR,
        HttpStatusCodes.CONFLICT.code,
      );
    }
  }

  await updatePlan(id, payload);
}
