import { Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { WORKSPACES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { getInvitationsService } from './get_invitations.service';

export async function getInvitationsController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const data = await getInvitationsService(workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        WORKSPACES_MESSAGES.INVITATIONS_LIST_SUCCESSFULLY,
        req.path,
        data,
      ),
    );
}
