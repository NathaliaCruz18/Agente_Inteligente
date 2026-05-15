import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { WORKSPACES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { acceptInvitationService } from './accept_invitation.service';
import { AcceptInvitationSchema } from '../domain/accept_invitation.schema';

export async function acceptInvitationController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const request = AcceptInvitationSchema.parse(req.body);
  await acceptInvitationService(request, user.id, user.email!);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        WORKSPACES_MESSAGES.INVITATION_ACCEPTED_SUCCESSFULLY,
        req.path,
      ),
    );
}
