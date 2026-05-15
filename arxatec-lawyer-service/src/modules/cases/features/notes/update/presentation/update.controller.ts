import { CASES_NOTES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { Request, Response } from 'express';
import { updateService } from './update.service';
import { UpdateParamsSchema, UpdateSchema } from '../domain/update.schema';

export async function updateController(req: Request, res: Response): Promise<Response> {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const request = UpdateSchema.parse(req.body);
  const { id } = UpdateParamsSchema.parse(req.params);
  await updateService(id, request, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CASES_NOTES_MESSAGES.NOTE_UPDATED_SUCCESSFULLY,
        req.path,
      ),
    );
}
