import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, PLANS_MESSAGES } from '../../../../../../constants';
import { findPriceById } from '../data/get.repository';

export async function getService(id: string) {
  const price = await findPriceById(id);
  if (!price) {
    throw new AppError(
      PLANS_MESSAGES.PLAN_PRICE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  return price;
}
