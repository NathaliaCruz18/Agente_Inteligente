import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../utils';
import { CALENDAR_MESSAGES, HttpStatusCodes } from '../../../../../constants';
import { getService } from './get.service';
import { GetSchema } from '../domain/get.schema';
import { getWorkspaceAccess } from '../../../../../utils/workspace_access';

export async function getController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const { id } = GetSchema.parse(req.params);
  const eventDetails = await getService(id, workspace.id, user.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CALENDAR_MESSAGES.EVENT_GET_SUCCESSFULLY,
        req.path,
        eventDetails,
      ),
    );
}