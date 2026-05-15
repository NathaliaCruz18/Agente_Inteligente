import { Request, Response } from 'express';
import { CASES_SUMMARY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { CreateSchema } from '../domain/create.schema';
import { createService } from './create.service';

export async function createController(req: Request, res: Response): Promise<Response> {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const request = CreateSchema.parse(req.body);

  const summaryId = await createService(request, workspace.id, user.id);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        CASES_SUMMARY_MESSAGES.SUMMARY_CREATED_SUCCESSFULLY,
        req.path,
        summaryId,
      ),
    );
}
