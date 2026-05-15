import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { ArchiveSchema } from '../domain/archive.schema';
import { archiveService } from './archive.service';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export const archiveController = async (req: Request, res: Response) => {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const request = ArchiveSchema.parse(req.params);

  await archiveService(request.id, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        DOCUMENTS_FOLDERS_MESSAGES.FILE_ARCHIVED_SUCCESSFULLY,
        req.path,
      ),
    );
};
