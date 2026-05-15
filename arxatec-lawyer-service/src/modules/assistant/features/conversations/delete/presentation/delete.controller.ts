import { Request, Response } from 'express';
import { DeleteSchema } from '../domain/delete.schema';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { deleteService } from './delete.service';

export async function deleteController(req: Request, res: Response): Promise<Response> {
  const { id } = DeleteSchema.parse(req.params);
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  await deleteService(id, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        ASSISTANT_MESSAGES.CONVERSATION_DELETED_SUCCESSFULLY,
        req.path,
      ),
    );
}

