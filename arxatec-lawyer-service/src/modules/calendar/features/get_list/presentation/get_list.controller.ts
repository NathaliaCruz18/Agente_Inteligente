import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../utils';
import { CALENDAR_MESSAGES, HttpStatusCodes } from '../../../../../constants';
import { GetListSchema } from '../domain/get_list.schema';
import { getListService } from './get_list.service';
import { getWorkspaceAccess } from '../../../../../utils/workspace_access';

export async function getListController(req: Request, res: Response) {
  const query = GetListSchema.parse(req.query);
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const result = await getListService(query, workspace, user.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CALENDAR_MESSAGES.EVENT_GET_LIST_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}
