import type { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { FINANCES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { deleteService } from './delete.service';
import { DeleteSchema } from '../domain/delete.schema';

export async function deleteController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const params = DeleteSchema.parse(req.params);
  await deleteService(params, user.id, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        FINANCES_MESSAGES.EXPENSE_DELETED_SUCCESSFULLY,
        req.path,
      ),
    );
}
