import { Request, Response } from 'express';
import { AppError, buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { HttpStatusCodes, KANBAN_TASKS_MESSAGES } from '../../../../../../constants';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { UploadAttachmentSchema } from '../domain/upload.schema';
import { uploadAttachmentService } from './upload.service';

export const uploadAttachmentController = async (req: Request, res: Response) => {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const request = UploadAttachmentSchema.parse(req.params);

  if (!req.file)
    throw new AppError(
      KANBAN_TASKS_MESSAGES.ATTACHMENT_FILE_REQUIRED_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );

  const attachment = await uploadAttachmentService(req.file, user.id, workspace.id, request.task_id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        KANBAN_TASKS_MESSAGES.ATTACHMENT_UPLOADED_SUCCESSFULLY,
        req.path,
        attachment,
      ),
    );
};
