import { Request, Response } from 'express';
import { CASES_SUMMARY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { GetSchema } from '../domain/get.schema';
import { getService } from './get.service';

export async function getController(req: Request, res: Response): Promise<Response> {
  await getAuthenticatedUser(req);
  const { case_id, id } = GetSchema.parse(req.params);
  const workspace = await getWorkspaceAccess(req);
  const result = await getService(case_id, id, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CASES_SUMMARY_MESSAGES.SUMMARY_GET_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}
