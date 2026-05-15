import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { WORKSPACES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { cancelInvitationService } from './cancel_invitation.service';
import { CancelInvitationSchema } from '../domain/cancel_invitation.schema';

export async function cancelInvitationController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const request = CancelInvitationSchema.parse(req.body);
  await cancelInvitationService(workspace.id, request, user.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        WORKSPACES_MESSAGES.INVITATION_CANCELLED_SUCCESSFULLY,
        req.path,
      ),
    );
}
