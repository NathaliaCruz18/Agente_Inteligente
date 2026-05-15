import type { Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { deleteService } from './delete.service';
import { DeleteSchema } from '../domain/delete.schema';

export async function deleteController(
  req: Request,
  res: Response,
): Promise<Response> {
  await getAuthenticatedUser(req);

  const workspace = await getWorkspaceAccess(req);
  const params = DeleteSchema.parse(req.params);

  await deleteService(workspace.id, params);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CONTACTS_MESSAGES.CONTACT_DELETED_SUCCESSFULLY,
        req.path,
      ),
    );
}