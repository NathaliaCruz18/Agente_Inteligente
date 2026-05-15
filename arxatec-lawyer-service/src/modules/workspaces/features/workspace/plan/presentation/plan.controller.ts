import { Request, Response } from 'express';
import { buildHttpResponse } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { WORKSPACES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { getWithPlanService } from './plan.service';

export async function getWithPlanController(req: Request, res: Response) {
  const workspace = await getWorkspaceAccess(req);
  const data = await getWithPlanService(workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        WORKSPACES_MESSAGES.WORKSPACE_GET_SUCCESSFULLY,
        req.path,
        data,
      ),
    );
}
