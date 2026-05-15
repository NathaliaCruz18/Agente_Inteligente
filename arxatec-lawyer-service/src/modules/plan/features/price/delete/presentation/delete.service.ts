import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, PLANS_MESSAGES } from '../../../../../../constants';
import { deletePrice, findPriceById, hasSubscriptions } from '../data/delete.repository';

export async function deleteService(id: string) {
  const price = await findPriceById(id);
  if (!price) {
    throw new AppError(
      PLANS_MESSAGES.PLAN_PRICE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  const inUse = await hasSubscriptions(id);
  if (inUse) {
    throw new AppError(
      PLANS_MESSAGES.PLAN_PRICE_HAS_SUBSCRIPTIONS_ERROR,
      HttpStatusCodes.CONFLICT.code,
    );
  }

  await deletePrice(id);
}
