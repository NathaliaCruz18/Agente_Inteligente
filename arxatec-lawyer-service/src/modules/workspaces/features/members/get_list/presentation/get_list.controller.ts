import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { WORKSPACES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { GetListSchema } from '../domain/get_list.schema';
import { getListService } from './get_list.service';

export async function getListController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const query = GetListSchema.parse(req.query);
  const data = await getListService(workspace.id, query);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        WORKSPACES_MESSAGES.MEMBERS_LIST_SUCCESSFULLY,
        req.path,
        data,
      ),
    );
}
