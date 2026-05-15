import type { Request, Response } from 'express';

import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { HttpStatusCodes, KANBAN_TASKS_MESSAGES } from '../../../../../../constants';

import { GetListSchema } from '../domain/get_list.schema';
import { getListService } from './get_list.service';

export async function getListController(req: Request, res: Response): Promise<Response> {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const payload = GetListSchema.parse({
    column_id: req.params.column_id,
    ...req.query,
  });

  const result = await getListService(payload, workspace.id, user.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        KANBAN_TASKS_MESSAGES.TASKS_FETCHED_SUCCESSFULLY,
        req.path,
        result.tasks,
        result.pagination,
      ),
    );
}
