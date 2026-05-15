import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { ImportGoogleDriveToWorkspaceSchema } from '../domain/import.schema';
import { importGoogleDriveFilesToWorkspaceService } from './import.service';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export const importGoogleDriveToWorkspaceController = async (req: Request, res: Response) => {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const request = ImportGoogleDriveToWorkspaceSchema.parse(req.body);

  const result = await importGoogleDriveFilesToWorkspaceService(
    user.id,
    workspace.id,
    request.file_ids,
    request.folder_ids,
    request.folder_id,
    request.google_account_id,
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
