import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, PLANS_MESSAGES } from '../../../../../../constants';
import type { UpdatePayload } from '../domain/update.payload';
import { findPriceById, updatePlanPrice, validateProviderPriceIdExists } from '../data/update.repository';

export async function updateService(id: string, payload: UpdatePayload) {
  const price = await findPriceById(id);
  if (!price) {
    throw new AppError(
      PLANS_MESSAGES.PLAN_PRICE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  if (payload.provider_price_id) {
    const exists = await validateProviderPriceIdExists(payload.provider_price_id, id);
    if (exists) {
      throw new AppError(
        PLANS_MESSAGES.PROVIDER_PRICE_ALREADY_EXISTS_ERROR,
        HttpStatusCodes.CONFLICT.code,
      );
    }
  }

  await updatePlanPrice(id, payload);
}
