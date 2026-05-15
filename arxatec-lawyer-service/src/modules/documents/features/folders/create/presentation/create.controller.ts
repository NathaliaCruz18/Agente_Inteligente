import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { CreateSchema } from '../domain/create.schema';
import { createService } from './create.service';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export async function createController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const body = CreateSchema.parse(req.body);
  const folder = await createService(body, workspace.id);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        DOCUMENTS_FOLDERS_MESSAGES.FOLDER_CREATED_SUCCESSFULLY,
        req.path,
        folder,
      ),
    );
}
