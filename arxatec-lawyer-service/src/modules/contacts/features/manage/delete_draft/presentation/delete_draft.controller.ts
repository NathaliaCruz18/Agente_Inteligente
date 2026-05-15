import type { Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { DeleteDraftParamsSchema } from '../domain/delete_draft.schema';
import { deleteDraftService } from './delete_draft.service';

export async function deleteDraftController(req: Request, res: Response): Promise<Response> {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const params = DeleteDraftParamsSchema.parse(req.params);

  await deleteDraftService(params, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CONTACTS_MESSAGES.CONTACT_DRAFT_DELETED_SUCCESSFULLY,
        req.path,
      ),
    );
}
