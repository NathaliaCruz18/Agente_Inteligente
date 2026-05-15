import type { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { FINANCES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { updateService } from './update.service';
import { UpdateParamsSchema, UpdateSchema } from '../domain/update.schema';

export async function updateController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const params = UpdateParamsSchema.parse(req.params);
  const body = UpdateSchema.parse(req.body);

  await updateService(params, body, user.id, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        FINANCES_MESSAGES.EXPENSE_UPDATED_SUCCESSFULLY,
        req.path,
      ),
    );
}
