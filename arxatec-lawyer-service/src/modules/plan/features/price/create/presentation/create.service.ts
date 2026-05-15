import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, PLANS_MESSAGES } from '../../../../../../constants';
import type { CreatePayload } from '../domain/create.payload';
import {
  createPlanPrice,
  validatePlanExists,
  validateProviderPriceIdExists,
} from '../data/create.repository';

export async function createService(payload: CreatePayload) {
  const existsPlan = await validatePlanExists(payload.plan_id);
  if (!existsPlan) {
    throw new AppError(PLANS_MESSAGES.PLAN_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  if (payload.provider_price_id) {
    const existsProviderPrice = await validateProviderPriceIdExists(payload.provider_price_id);
    if (existsProviderPrice) {
      throw new AppError(
        PLANS_MESSAGES.PROVIDER_PRICE_ALREADY_EXISTS_ERROR,
        HttpStatusCodes.CONFLICT.code,
      );
    }
  }

  const input = {
    plan_id: payload.plan_id,
    currency: payload.currency,
    amount: Number(payload.amount),
    interval: payload.interval,
    is_intro: payload.is_intro,
    starts_at: payload.starts_at ?? undefined,
    ends_at: payload.ends_at ?? undefined,
    provider_price_id: payload.provider_price_id ?? undefined,
  };

  await createPlanPrice(input);
}
