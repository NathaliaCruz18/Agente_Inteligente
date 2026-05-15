import type { Request, Response } from 'express';
import { HttpStatusCodes, KANBAN_TASKS_MESSAGES } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { CreateDraftBodySchema } from '../domain/create_draft.schema';
import { createDraftService } from './create_draft.service';

export async function createDraftController(req: Request, res: Response): Promise<Response> {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const body = CreateDraftBodySchema.parse(req.body);
  const result = await createDraftService(body, workspace.id);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        KANBAN_TASKS_MESSAGES.TASK_DRAFT_CREATED,
        req.path,
        result,
      ),
    );
}
