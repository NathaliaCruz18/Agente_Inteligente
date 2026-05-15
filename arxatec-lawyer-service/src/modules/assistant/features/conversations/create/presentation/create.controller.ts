import { Request, Response } from 'express';
import { CreateSchema } from '../domain/create.schema';
import { createService } from './create.service';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

export async function createController(req: Request, res: Response): Promise<Response> {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const createRequest = CreateSchema.parse(req.body);
  const conversation = await createService(createRequest, workspace.id);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        ASSISTANT_MESSAGES.CONVERSATION_CREATED_SUCCESSFULLY,
        req.path,
        conversation,
      ),
    );
}
