import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../utils';
import { CALENDAR_MESSAGES, HttpStatusCodes } from '../../../../../constants';
import { deleteService } from './delete.service';
import { DeleteSchema } from '../domain/delete.schema';
import { getWorkspaceAccess } from '../../../../../utils/workspace_access';

export async function deleteController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const { id } = DeleteSchema.parse(req.params);
  await deleteService(id, workspace);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CALENDAR_MESSAGES.EVENT_DELETED_SUCCESSFULLY,
        req.path,
      ),
    );
}
