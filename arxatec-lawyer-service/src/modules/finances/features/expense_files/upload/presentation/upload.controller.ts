import { Request, Response } from 'express';
import { AppError, buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { HttpStatusCodes, FINANCES_MESSAGES } from '../../../../../../constants';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { UploadExpenseFileSchema } from '../domain/upload.schema';
import { uploadExpenseFileService } from './upload.service';

export const uploadExpenseFileController = async (req: Request, res: Response) => {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const request = UploadExpenseFileSchema.parse(req.params);

  if (!req.file)
    throw new AppError(
      FINANCES_MESSAGES.EXPENSE_FILE_REQUIRED_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );

  await uploadExpenseFileService(req.file, user.id, workspace.id, request.expense_id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        FINANCES_MESSAGES.EXPENSE_FILE_UPLOADED_SUCCESSFULLY,
        req.path,
      ),
    );
};
