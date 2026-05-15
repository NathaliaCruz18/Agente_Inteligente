import type { Request, Response } from 'express';
import { HttpStatusCodes, KANBAN_TASKS_MESSAGES } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { CreateTaskMessageSchema } from '../domain/create.schema';
import { createMessageService } from './create.service';

export async function createMessageController(req: Request, res: Response): Promise<Response> {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const { task_id } = req.params;
  const payload = CreateTaskMessageSchema.parse(req.body);

  const message = await createMessageService(workspace.id, task_id as string, user.id, payload);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        KANBAN_TASKS_MESSAGES.TASK_CREATED,
        req.path,
        message,
      ),
    );
}
