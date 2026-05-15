import type { Request, Response } from 'express';

import { HttpStatusCodes, KANBAN_TASKS_MESSAGES } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

import { DeleteSchema } from '../domain/delete.schema';
import { deleteService } from './delete.service';

export async function deleteController(req: Request, res: Response): Promise<Response> {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const payload = DeleteSchema.parse({
    id: req.params.id,
  });

  await deleteService(payload, workspace.id);

  return res.status(HttpStatusCodes.OK.code).json(
    buildHttpResponse(
      HttpStatusCodes.OK.code,
      KANBAN_TASKS_MESSAGES.TASK_DELETED_SUCCESSFULLY,
      req.path,
    ),
  );
}
