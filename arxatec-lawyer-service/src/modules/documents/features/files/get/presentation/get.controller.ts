import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { GetFileSchema } from '../domain/get.schema';
import { getFileService } from './get.service';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export const getFileController = async (req: Request, res: Response) => {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const { id: fileId } = GetFileSchema.parse(req.params);

  const file = await getFileService(fileId, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        DOCUMENTS_FOLDERS_MESSAGES.FILE_GET_SUCCESSFULLY,
        req.path,
        file,
      ),
    );
};
