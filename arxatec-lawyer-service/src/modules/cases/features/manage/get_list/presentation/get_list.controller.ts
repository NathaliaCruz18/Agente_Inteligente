import type { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { CASES_MANAGE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { GetListSchema } from '../domain/get_list.schema';
import { getListService } from './get_list.service';

export async function getListController(req: Request, res: Response): Promise<Response> {
  const query = GetListSchema.parse(req.query);
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const result = await getListService(workspace.id, query);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CASES_MANAGE_MESSAGES.CASE_LIST_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}
