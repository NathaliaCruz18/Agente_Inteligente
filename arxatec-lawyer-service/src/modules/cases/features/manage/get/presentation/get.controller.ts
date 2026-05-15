import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { CASES_MANAGE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { getService } from './get.service';
import { GetSchema } from '../domain/get.schema';

export async function getController(req: Request, res: Response) {
  const { id } = GetSchema.parse(req.params);
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const data = await getService(id, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CASES_MANAGE_MESSAGES.CASE_GET_SUCCESSFULLY,
        req.path,
        data,
      ),
    );
}
