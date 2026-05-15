import { UpdateParamsRequest, UpdateRequest } from '../domain/update.payload';
import { findIncomeById, updateIncome } from '../data/update.repository';
import { AppError } from '../../../../../../utils';
import { FINANCES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

export async function updateService(
  params: UpdateParamsRequest,
  body: UpdateRequest,
  workspaceId: string,
) {
  let caseId = undefined;
  if (body.case_id) caseId = body.case_id;
  const income = await findIncomeById(params.id, workspaceId);
  if (!income)
    throw new AppError(FINANCES_MESSAGES.INCOME_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);

  await updateIncome(params.id, {
    amount: body.amount,
    description: body.description,
    category: body.category,
    payment_method: body.payment_method,
    status: body.status,
    date: body.date ? new Date(body.date) : undefined,
    case_id: caseId,
  });
}
