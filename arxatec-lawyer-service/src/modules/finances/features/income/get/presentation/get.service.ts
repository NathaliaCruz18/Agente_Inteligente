import { AppError } from '../../../../../../utils';
import { FINANCES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { getIncomeById } from '../data/get.repository';

export async function getService(incomeId: string, workspaceId: string) {
  const income = await getIncomeById(incomeId, workspaceId);

  if (!income)
    throw new AppError(FINANCES_MESSAGES.INCOME_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);

  return income;
}
