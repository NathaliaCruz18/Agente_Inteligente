import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { WORKSPACES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { GetListSchema } from '../domain/get_list.schema';
import { getListService } from './get_list.service';

export async function getListController(req: Request, res: Response): Promise<Response> {
  const query = GetListSchema.parse(req.query);
  const user = await getAuthenticatedUser(req);
  const result = await getListService(user.id, query);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        WORKSPACES_MESSAGES.WORKSPACE_LIST_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}
