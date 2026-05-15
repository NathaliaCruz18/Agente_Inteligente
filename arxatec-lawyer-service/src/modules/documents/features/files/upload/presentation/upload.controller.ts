import { Request, Response } from 'express';
import { AppError, buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { UploadSchema } from '../domain/upload.schema';
import { uploadService } from './upload.service';
import { ModuleFiles } from '../../../../../../types';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export const uploadController = async (req: Request, res: Response) => {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const request = UploadSchema.parse(req.body);

  if (!req.file) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.FILE_UPLOAD_REQUIRED_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  const result = await uploadService(
    req.file,
    user.id,
    workspace.id,
    request.id,
    request.module as ModuleFiles,
    request.isReplacement,
    request.fileId,
  );

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        DOCUMENTS_FOLDERS_MESSAGES.FILE_UPLOAD_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
};
