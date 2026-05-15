import { Request, Response } from 'express';
import { HttpStatusCodes, KANBAN_COLUMNS_MESSAGES } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser, getWorkspaceAccess } from '../../../../../../utils';
import { DeleteSchema } from '../domain/delete.schema';
import { deleteService } from './delete.service';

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
        KANBAN_COLUMNS_MESSAGES.COLUMN_DELETED_SUCCESSFULLY,
        req.path,
      ),
    );
}
