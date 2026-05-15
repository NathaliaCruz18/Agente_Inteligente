import type { Request, Response } from 'express';
import { HttpStatusCodes, KANBAN_TASKS_MESSAGES } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { MoveSchema } from '../domain/move.schema';
import { moveService } from './move.service';

export async function moveController(req: Request, res: Response): Promise<Response> {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const payload = MoveSchema.parse({
    ...req.params,
    ...req.body,
  });

  await moveService(payload, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        KANBAN_TASKS_MESSAGES.TASK_MOVED_SUCCESSFULLY,
        req.path,
      ),
    );
}
