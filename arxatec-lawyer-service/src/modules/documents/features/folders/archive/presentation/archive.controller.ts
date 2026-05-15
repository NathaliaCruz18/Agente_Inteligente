import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { ArchiveSchema } from '../domain/archive.schema';
import { archiveService } from './archive.service';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export async function archiveController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const params = ArchiveSchema.parse({ id: req.params.id });
  await archiveService(params, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        DOCUMENTS_FOLDERS_MESSAGES.FOLDER_ARCHIVED_SUCCESSFULLY,
        req.path,
      ),
    );
}
