import type { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { FINANCES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { GetSchema } from '../domain/get.schema';
import { getService } from './get.service';

export async function getController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const { id: expenseId } = GetSchema.parse(req.params);
  const expense = await getService(expenseId, user.id, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        FINANCES_MESSAGES.EXPENSE_RETRIEVED_SUCCESSFULLY,
        req.path,
        expense,
      ),
    );
}
