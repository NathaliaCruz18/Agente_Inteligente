import type { Request, Response } from 'express';
import { HttpStatusCodes, KANBAN_TASKS_MESSAGES } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { getTaskMessagesService } from './get.service';

export async function getTaskMessagesController(req: Request, res: Response): Promise<Response> {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const { task_id } = req.params;

  const messages = await getTaskMessagesService(workspace.id, task_id as string, user.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        KANBAN_TASKS_MESSAGES.TASKS_FETCHED_SUCCESSFULLY,
        req.path,
        messages,
      ),
    );
}
