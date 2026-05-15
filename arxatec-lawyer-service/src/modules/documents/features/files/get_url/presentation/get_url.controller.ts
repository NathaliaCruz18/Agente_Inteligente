import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { GetFileUrlSchema } from '../domain/get_url.schema';
import { getFileUrlService } from './get_url.service';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export const getFileUrlController = async (req: Request, res: Response) => {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const { id: fileId } = GetFileUrlSchema.parse(req.params);

  const result = await getFileUrlService(fileId, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        DOCUMENTS_FOLDERS_MESSAGES.FILE_GET_URL_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
};
