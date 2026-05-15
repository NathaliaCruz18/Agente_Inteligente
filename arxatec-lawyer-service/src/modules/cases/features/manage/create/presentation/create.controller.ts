import type { Request, Response } from 'express';
import { CreateSchema } from '../domain/create.schema';
import { createService } from './create.service';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { CASES_MANAGE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

export async function createController(req: Request, res: Response): Promise<Response> {
  const authUser = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const createRequest = CreateSchema.parse(req.body);

  const caseCreated = await createService(createRequest, authUser.id, workspace.id);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        CASES_MANAGE_MESSAGES.CASE_CREATED_SUCCESSFULLY,
        req.path,
        caseCreated,
      ),
    );
}