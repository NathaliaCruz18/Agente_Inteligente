// @ts-ignore
import type { Express } from 'express';
import type { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { WORKSPACES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { updateService } from './update.service';
import { UpdateSchema } from '../domain/update.schema';

export async function updateController(req: Request, res: Response) {
  const workspace = await getWorkspaceAccess(req);
  const request = UpdateSchema.parse(req.body);
  const user = await getAuthenticatedUser(req);
  await getWorkspaceAccess(req);
  const avatar = req.file as Express.Multer.File | undefined;
  await updateService(workspace.id, request, user.id, avatar);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        WORKSPACES_MESSAGES.WORKSPACE_UPDATED_SUCCESSFULLY,
        req.path,
      ),
    );
}
