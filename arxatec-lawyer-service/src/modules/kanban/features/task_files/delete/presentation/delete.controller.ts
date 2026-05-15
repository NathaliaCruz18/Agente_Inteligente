import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { HttpStatusCodes, KANBAN_TASKS_MESSAGES } from '../../../../../../constants';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { DeleteAttachmentSchema } from '../domain/delete.schema';
import { deleteAttachmentService } from './delete.service';

export const deleteAttachmentController = async (req: Request, res: Response): Promise<Response> => {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const request = DeleteAttachmentSchema.parse(req.params);
  await deleteAttachmentService(request, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        KANBAN_TASKS_MESSAGES.ATTACHMENT_DELETED_SUCCESSFULLY,
        req.path,
      ),
    );
};
