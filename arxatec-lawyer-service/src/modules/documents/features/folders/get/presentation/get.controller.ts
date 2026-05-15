import type { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { HttpStatusCodes } from '../../../../../../constants';
import { GetSchema } from '../domain/get.schema';
import { getService } from './get.service';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export async function getController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const { id } = GetSchema.parse(req.params);
  const folder = await getService(id, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(HttpStatusCodes.OK.code, 'Folder retrieved successfully', req.path, folder),
    );
}
