import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { RestoreSchema } from '../domain/restore.schema';
import { restoreService } from './restore.service';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export async function restoreController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const params = RestoreSchema.parse({ id: req.params.id });
  await restoreService(params, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        DOCUMENTS_FOLDERS_MESSAGES.FOLDER_RESTORED_SUCCESSFULLY,
        req.path,
      ),
    );
}
