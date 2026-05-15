import { Request, Response } from 'express';
import { GetSchema } from '../domain/get.schema';
import { getService } from './get.service';
import { getAuthenticatedUser, buildHttpResponse } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

export async function getController(req: Request, res: Response): Promise<Response> {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const { id } = GetSchema.parse(req.params);
  const conversation = await getService(id, workspace.id, user.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        ASSISTANT_MESSAGES.CONVERSATION_GET_SUCCESSFULLY,
        req.path,
        conversation,
      ),
    );
}
