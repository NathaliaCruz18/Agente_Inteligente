import type { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { KANBAN_SPACES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { getService } from './get.service';
import { GetSchema } from '../domain/get.schema';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export async function getController(req: Request, res: Response): Promise<Response> {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const { id } = GetSchema.parse(req.params);
  const space = await getService(id, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        KANBAN_SPACES_MESSAGES.SPACES_FETCHED_SUCCESSFULLY,
        req.path,
        space,
      ),
    );
}
