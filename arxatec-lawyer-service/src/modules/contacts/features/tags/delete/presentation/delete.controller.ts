import type { Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { DeleteTagParamsSchema } from '../domain/delete.schema';
import { deleteTagService } from './delete.service';

export async function deleteTagController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const params = DeleteTagParamsSchema.parse(req.params);
  await deleteTagService(workspace.id, params);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CONTACTS_MESSAGES.CONTACT_TAG_DELETED_SUCCESSFULLY,
        req.path,
      ),
    );
}
