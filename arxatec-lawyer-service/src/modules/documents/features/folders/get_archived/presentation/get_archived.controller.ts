import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { getArchivedService } from './get_archived.service';
import { GetArchivedSchema } from '../domain/get_archived.schema';
import { FileType } from '../../../../../../types';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export const getArchivedController = async (req: Request, res: Response) => {
  const request = GetArchivedSchema.parse(req.query);
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const result = await getArchivedService(
    workspace.id,
    request.folder_id,
    request.search,
    request.type as FileType,
    request.mime_type,
  );

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        DOCUMENTS_FOLDERS_MESSAGES.FOLDER_GET_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
};
