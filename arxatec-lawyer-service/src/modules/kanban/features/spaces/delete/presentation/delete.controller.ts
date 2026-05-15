import { Request, Response } from 'express';
import { HttpStatusCodes, KANBAN_SPACES_MESSAGES } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { DeleteSchema } from '../domain/delete.schema';
import { deleteService } from './delete.service';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export async function deleteController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const request = DeleteSchema.parse(req.params);
  await deleteService(request, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        KANBAN_SPACES_MESSAGES.SPACE_DELETED_SUCCESSFULLY,
        req.path,
      ),
    );
}
