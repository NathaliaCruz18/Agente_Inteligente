import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { CASES_MANAGE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { updateService } from './update.service';
import { UpdateParamsSchema, UpdateSchema } from '../domain/update.schema';

export async function updateController(req: Request, res: Response): Promise<Response> {
  const { id } = UpdateParamsSchema.parse(req.params);
  const request = UpdateSchema.parse(req.body);

  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  await updateService(id, request, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CASES_MANAGE_MESSAGES.CASE_UPDATED_SUCCESSFULLY,
        req.path,
      ),
    );
}