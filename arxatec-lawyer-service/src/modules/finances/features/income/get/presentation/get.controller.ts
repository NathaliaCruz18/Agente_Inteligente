import type { Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { FINANCES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { GetSchema } from '../domain/get.schema';
import { getService } from './get.service';

export async function getController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const { id: incomeId } = GetSchema.parse(req.params);
  const income = await getService(incomeId, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        FINANCES_MESSAGES.INCOME_RETRIEVED_SUCCESSFULLY,
        req.path,
        income,
      ),
    );
}
