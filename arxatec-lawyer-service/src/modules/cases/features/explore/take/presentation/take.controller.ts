import { Request, Response } from 'express';
import { TakeSchema } from '../domain/take.schema';
import { takeService } from './take.service';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { CASES_EXPLORE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

export async function takeController(req: Request, res: Response) {
  const authUser = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const { id } = TakeSchema.parse(req.params);
  const caseId = await takeService(id, authUser, workspace.id);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        CASES_EXPLORE_MESSAGES.CASE_TAKEN_SUCCESSFULLY,
        req.path,
        { id: caseId },
      ),
    );
}
