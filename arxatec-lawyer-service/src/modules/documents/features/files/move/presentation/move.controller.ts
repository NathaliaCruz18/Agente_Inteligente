import { Request, Response } from 'express';
import { buildHttpResponse } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { MoveSchema } from '../domain/move.schema';
import { moveService } from './move.service';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export const moveController = async (req: Request, res: Response) => {
  const workspace = await getWorkspaceAccess(req);
  const request = MoveSchema.parse(req.body);

  const result = await moveService(request.file_id, request.target_folder_id, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        DOCUMENTS_FOLDERS_MESSAGES.FILE_MOVED_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
};
