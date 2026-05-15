import { Request, Response } from 'express';
import { CASES_NOTES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { GetListSchema } from '../domain/get_list.schema';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { getListService } from './get_list.service';

export const getListController = async (req: Request, res: Response) => {
  const { id } = GetListSchema.parse(req.params);
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const result = await getListService(id, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CASES_NOTES_MESSAGES.NOTE_GET_LIST_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
};
