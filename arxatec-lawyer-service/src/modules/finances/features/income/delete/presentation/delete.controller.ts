import type { Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { FINANCES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { deleteService } from './delete.service';
import { DeleteSchema } from '../domain/delete.schema';

export async function deleteController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const params = DeleteSchema.parse(req.params);
  await deleteService(params, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        FINANCES_MESSAGES.INCOME_DELETED_SUCCESSFULLY,
        req.path,
      ),
    );
}
