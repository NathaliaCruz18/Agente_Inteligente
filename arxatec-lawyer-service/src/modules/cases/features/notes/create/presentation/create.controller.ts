import { CASES_NOTES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { CreateParamsSchema, CreateSchema } from '../domain/create.schema';
import { Request, Response } from 'express';
import { createService } from './create.service';

export async function createController(req: Request, res: Response): Promise<Response> {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const request = CreateSchema.parse(req.body);
  const params = CreateParamsSchema.parse(req.params);
  await createService(params.id, request, workspace.id);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        CASES_NOTES_MESSAGES.NOTE_CREATED_SUCCESSFULLY,
        req.path,
      ),
    );
}
