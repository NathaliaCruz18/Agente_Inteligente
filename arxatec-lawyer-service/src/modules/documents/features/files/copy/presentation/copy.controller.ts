import type { Request, Response } from 'express';

import {
  DOCUMENTS_FOLDERS_MESSAGES,
  HttpStatusCodes,
} from '../../../../../../constants';
import {
  buildHttpResponse,
  getAuthenticatedUser,
} from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { CopyFilesSchema } from '../domain/copy.schema';
import { copyFilesService } from './copy.service';

export const copyFilesController = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const request = CopyFilesSchema.parse(req.body);

  const result = await copyFilesService(
    user.id,
    workspace.id,
    request.file_ids,
    request.folder_ids,
    request.folder_id,
  );

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        DOCUMENTS_FOLDERS_MESSAGES.FILES_COPIED_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
};