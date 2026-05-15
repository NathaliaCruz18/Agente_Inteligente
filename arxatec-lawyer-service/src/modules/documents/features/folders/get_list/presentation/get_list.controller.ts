import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { getListService } from './get_list.service';
import { GetListSchema } from '../domain/get_list.schema';
import { FileType, ModuleFiles } from '../../../../../../types';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export const getListController = async (req: Request, res: Response) => {
  const request = GetListSchema.parse(req.query);
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const result = await getListService(
    workspace.id,
    request.folder_id,
    request.search,
    request.type as FileType,
    request.mime_type,
    request.module as ModuleFiles,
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
