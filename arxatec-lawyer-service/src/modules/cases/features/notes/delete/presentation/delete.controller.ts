import { CASES_NOTES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { Request, Response } from 'express';
import { DeleteSchema } from '../domain/delete.schema';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { deleteService } from './delete.service';

export const deleteController = async (req: Request, res: Response) => {
  const { id } = DeleteSchema.parse(req.params);
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  await deleteService(id, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CASES_NOTES_MESSAGES.NOTE_DELETED_SUCCESSFULLY,
        req.path,
      ),
    );
};
