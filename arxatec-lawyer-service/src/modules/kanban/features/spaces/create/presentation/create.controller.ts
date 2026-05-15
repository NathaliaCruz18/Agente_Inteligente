import { Request, Response } from 'express';
import { HttpStatusCodes, KANBAN_SPACES_MESSAGES } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { CreateSchema } from '../domain/create.schema';
import { createService } from './create.service';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export async function createController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const body = CreateSchema.parse(req.body);
  await createService(body, workspace.id);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        KANBAN_SPACES_MESSAGES.SPACE_CREATED,
        req.path,
      ),
    );
}
