import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { RestoreSchema } from '../domain/restore.schema';
import { restoreService } from './restore.service';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export const restoreController = async (req: Request, res: Response) => {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const request = RestoreSchema.parse(req.params);

  await restoreService(request.id, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        DOCUMENTS_FOLDERS_MESSAGES.FILE_RESTORED_SUCCESSFULLY,
        req.path,
      ),
    );
};
