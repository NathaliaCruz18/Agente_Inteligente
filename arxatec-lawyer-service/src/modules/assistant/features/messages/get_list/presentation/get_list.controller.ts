import { Request, Response } from 'express';
import { GetListSchema } from '../domain/get_list.schema';
import { getListService } from './get_list.service';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

export async function getListController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const params = GetListSchema.parse(req.params);
  const messages = await getListService(params.id, workspace.id, user.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        ASSISTANT_MESSAGES.MESSAGE_LIST_SUCCESSFULLY,
        req.path,
        messages,
      ),
    );
}
