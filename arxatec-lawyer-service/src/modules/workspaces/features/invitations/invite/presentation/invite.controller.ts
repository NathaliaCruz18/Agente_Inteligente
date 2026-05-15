import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { WORKSPACES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { inviteService } from './invite.service';
import { InviteSchema } from '../domain/invite.schema';

export async function inviteController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const request = InviteSchema.parse(req.body);
  await inviteService(workspace.id, request, user.id);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        WORKSPACES_MESSAGES.INVITATION_SENT_SUCCESSFULLY,
        req.path,
      ),
    );
}
