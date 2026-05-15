import type { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { getListGoogleDriveAccountsService } from './get_list.service';

export async function getListGoogleDriveAccountsController(
  req: Request,
  res: Response,
): Promise<void> {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const accounts = await getListGoogleDriveAccountsService(user.id, workspace.id);

  res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_ACCOUNTS_LIST_SUCCESS,
        req.path,
        accounts,
      ),
    );
}
