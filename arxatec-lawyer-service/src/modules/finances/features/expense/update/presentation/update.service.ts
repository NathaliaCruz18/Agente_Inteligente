import { UpdateParamsRequest, UpdateRequest } from '../domain/update.payload';
import { findExpenseById, updateExpense } from '../data/update.repository';
import { AppError } from '../../../../../../utils';
import { FINANCES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { FinanceStatus } from '../../../../../../types';

export async function updateService(
  params: UpdateParamsRequest,
  body: UpdateRequest,
  userId: string,
  workspaceId: string,
) {
  let caseId = undefined;
  const expense = await findExpenseById(params.id, workspaceId);
  if (!expense)
    throw new AppError(FINANCES_MESSAGES.EXPENSE_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);

  if (body.case_id) caseId = body.case_id;
  await updateExpense(params.id, {
    amount: body.amount,
    description: body.description,
    category: body.category,
    payment_method: body.payment_method,
    status: body.status as FinanceStatus,
    date: body.date ? new Date(body.date) : undefined,
    case_id: caseId,
  });
}
