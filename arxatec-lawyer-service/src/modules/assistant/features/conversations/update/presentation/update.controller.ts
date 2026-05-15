import { Request, Response } from 'express';
import { UpdateParamsSchema, UpdateSchema } from '../domain/update.schema';
import { updateService } from './update.service';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

export async function updateController(req: Request, res: Response): Promise<Response> {
  const { id } = UpdateParamsSchema.parse(req.params);
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const updateRequest = UpdateSchema.parse(req.body);
  await updateService(id, updateRequest, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        ASSISTANT_MESSAGES.CONVERSATION_UPDATED_SUCCESSFULLY,
        req.path,
      ),
    );
}

