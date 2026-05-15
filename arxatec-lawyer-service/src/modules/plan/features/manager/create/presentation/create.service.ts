import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, PLANS_MESSAGES } from '../../../../../../constants';
import type { CreatePayload } from '../domain/create.payload';
import { createPlan, validatePlanCodeExists } from '../data/create.repository';

export async function createService(payload: CreatePayload) {
  const exists = await validatePlanCodeExists(payload.code);
  if (exists) {
    throw new AppError(
      PLANS_MESSAGES.PLAN_CODE_ALREADY_EXISTS_ERROR,
      HttpStatusCodes.CONFLICT.code,
    );
  }

  await createPlan(payload);
}
