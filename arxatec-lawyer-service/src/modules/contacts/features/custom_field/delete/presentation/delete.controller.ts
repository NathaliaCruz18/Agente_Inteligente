import type { Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { DeleteCustomFieldParamsSchema } from '../domain/delete.schema';
import { deleteCustomFieldService } from './delete.service';

export async function deleteCustomFieldController(
  req: Request,
  res: Response,
): Promise<Response> {
  await getAuthenticatedUser(req);

  const workspace = await getWorkspaceAccess(req);
  const params = DeleteCustomFieldParamsSchema.parse(req.params);

  await deleteCustomFieldService(workspace.id, params);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CONTACTS_MESSAGES.CUSTOM_FIELD_DELETED_SUCCESSFULLY,
        req.path,
      ),
    );
}