import { Request, Response } from 'express';
import { CASES_SUMMARY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { GetListSchema } from '../domain/get_list.schema';
import { getListService } from './get_list.service';

export async function getListController(req: Request, res: Response): Promise<Response> {
  await getAuthenticatedUser(req);
  const { case_id } = GetListSchema.parse(req.params);
  const workspace = await getWorkspaceAccess(req);

  const result = await getListService(case_id, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CASES_SUMMARY_MESSAGES.SUMMARY_GET_LIST_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}
