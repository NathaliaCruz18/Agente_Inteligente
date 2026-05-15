import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { WORKSPACES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { deleteService } from './delete.service';

export async function deleteController(req: Request, res: Response): Promise<Response> {
  const workspace = await getWorkspaceAccess(req);
  const user = await getAuthenticatedUser(req);
  await getWorkspaceAccess(req);
  await deleteService(workspace.id, user.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        WORKSPACES_MESSAGES.WORKSPACE_DELETED_SUCCESSFULLY,
        req.path,
      ),
    );
}
