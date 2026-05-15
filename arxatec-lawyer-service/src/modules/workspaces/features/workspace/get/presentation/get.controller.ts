import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { WORKSPACES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { getService } from './get.service';

export async function getController(req: Request, res: Response) {
  const workspace = await getWorkspaceAccess(req);
  await getAuthenticatedUser(req);
  const data = await getService(workspace.id, workspace.role);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        WORKSPACES_MESSAGES.WORKSPACE_GET_SUCCESSFULLY,
        req.path,
        data,
      ),
    );
}
