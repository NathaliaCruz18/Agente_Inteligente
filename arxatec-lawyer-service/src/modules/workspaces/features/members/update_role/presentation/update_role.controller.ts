import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { WORKSPACES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { updateRoleService } from './update_role.service';
import { UpdateRoleSchema } from '../domain/update_role.schema';

export async function updateRoleController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const request = UpdateRoleSchema.parse(req.body);
  await updateRoleService(workspace.id, request, user.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        WORKSPACES_MESSAGES.MEMBER_ROLE_UPDATED_SUCCESSFULLY,
        req.path,
      ),
    );
}
