import { AppError } from '../../../../../../utils';
import { FINANCES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { getExpenseById } from '../data/get.repository';

export async function getService(expenseId: string, userId: string, workspaceId: string) {
  const expense = await getExpenseById(expenseId, workspaceId);
  if (!expense)
    throw new AppError(FINANCES_MESSAGES.EXPENSE_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);

  return expense;
}
