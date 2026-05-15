import type { Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { ListFilesQuerySchema } from '../domain/list_files.schema';
import { listFilesService } from './list_files.service';

export async function listFilesController(req: Request, res: Response): Promise<void> {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const query = ListFilesQuerySchema.parse({
    folder_id: req.query.folder_id,
    skip_token: req.query.skip_token,
    microsoft_account_id: req.query.microsoft_account_id,
    search: req.query.search,
  });

  const result = await listFilesService(user.id, workspace.id, query);

  res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_FILES_LIST_SUCCESS,
        req.path,
        result,
      ),
    );
}
