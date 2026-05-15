import type { Request, Response } from 'express';
import { getMyInvitationsService } from './get_my_invitations.service';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { HttpStatusCodes, WORKSPACES_MESSAGES } from '../../../../../../constants';

export async function getMyInvitationsController(req: Request, res: Response): Promise<Response> {
  const currentUser = await getAuthenticatedUser(req);
  const data = await getMyInvitationsService(currentUser.email!);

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
