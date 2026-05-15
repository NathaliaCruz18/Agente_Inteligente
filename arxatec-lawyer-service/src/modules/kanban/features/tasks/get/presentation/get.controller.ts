import type { Request, Response } from 'express';
import { HttpStatusCodes, KANBAN_TASKS_MESSAGES } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { GetByIdSchema } from '../domain/get.schema';
import { getService } from './get.service';

export async function getController(req: Request, res: Response): Promise<Response> {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const request = GetByIdSchema.parse(req.params);
  const task = await getService(request.id, workspace.id, user.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        KANBAN_TASKS_MESSAGES.TASK_FETCHED_SUCCESSFULLY,
        req.path,
        task,
      ),
    );
}
