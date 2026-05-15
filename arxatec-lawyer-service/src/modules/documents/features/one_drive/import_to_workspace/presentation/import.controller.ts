import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { ImportOneDriveToWorkspaceSchema } from '../domain/import.schema';
import { importOneDriveFilesToWorkspaceService } from './import.service';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export const importOneDriveToWorkspaceController = async (req: Request, res: Response) => {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const request = ImportOneDriveToWorkspaceSchema.parse(req.body);

  const result = await importOneDriveFilesToWorkspaceService(
    user.id,
    workspace.id,
    request.file_ids,
    request.folder_ids,
    request.folder_id,
    request.microsoft_account_id,
  );

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        DOCUMENTS_FOLDERS_MESSAGES.CLOUD_FILES_IMPORTED_TO_WORKSPACE_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
};
