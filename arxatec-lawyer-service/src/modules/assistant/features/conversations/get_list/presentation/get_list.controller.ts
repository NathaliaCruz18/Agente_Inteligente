import { Request, Response } from 'express';
import { GetListSchema } from '../domain/get_list.schema';
import { getListService } from './get_list.service';
import { getAuthenticatedUser, buildHttpResponse } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

export async function getListController(req: Request, res: Response): Promise<Response> {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const query = GetListSchema.parse(req.query);
  const result = await getListService(workspace.id, query, user.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        ASSISTANT_MESSAGES.CONVERSATION_LIST_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}
