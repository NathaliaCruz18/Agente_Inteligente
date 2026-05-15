import type { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { KANBAN_SPACES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { getListService } from './get_list.service';
import { GetListSchema } from '../domain/get_list.schema';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export async function getListController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const query = GetListSchema.parse(req.query);
  const result = await getListService(workspace.id, query);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        KANBAN_SPACES_MESSAGES.SPACES_FETCHED_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}
