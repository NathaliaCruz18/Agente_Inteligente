import type { Request, Response } from 'express';
import { HttpStatusCodes, KANBAN_TASKS_MESSAGES } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { UpdateRequestSchema } from '../domain/update.schema';
import { updateService } from './update.service';

export async function updateController(req: Request, res: Response): Promise<Response> {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const payload = UpdateRequestSchema.parse({
    ...req.params,
    ...req.body,
  });

  await updateService(payload, workspace.id, user.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        KANBAN_TASKS_MESSAGES.TASK_UPDATED_SUCCESSFULLY,
        req.path,
      ),
    );
}
