import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { DeleteSchema } from '../domain/delete.schema';
import { deleteService } from './delete.service';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export async function deleteController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const request = DeleteSchema.parse({ id: req.params.id });

  await deleteService(request, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        DOCUMENTS_FOLDERS_MESSAGES.FOLDER_DELETED_SUCCESSFULLY,
        req.path,
      ),
    );
}
