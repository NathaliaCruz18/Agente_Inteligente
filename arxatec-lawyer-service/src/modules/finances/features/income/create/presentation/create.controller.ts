import type { Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { FINANCES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { CreateSchema } from '../domain/create.schema';
import { createService } from './create.service';

export async function createController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const request = CreateSchema.parse(req.body);
  const income = await createService(request, user.id, workspace.id);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        FINANCES_MESSAGES.INCOME_CREATED_SUCCESSFULLY,
        req.path,
        income.id,
      ),
    );
}
