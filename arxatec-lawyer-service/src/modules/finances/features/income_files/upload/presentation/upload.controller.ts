import { Request, Response } from 'express';
import { AppError, buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { HttpStatusCodes, FINANCES_MESSAGES } from '../../../../../../constants';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { UploadIncomeFileSchema } from '../domain/upload.schema';
import { uploadIncomeFileService } from './upload.service';

export const uploadIncomeFileController = async (req: Request, res: Response) => {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const request = UploadIncomeFileSchema.parse(req.params);

  if (!req.file)
    throw new AppError(
      FINANCES_MESSAGES.INCOME_FILE_REQUIRED_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );

  await uploadIncomeFileService(req.file, user.id, workspace.id, request.income_id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        FINANCES_MESSAGES.INCOME_FILE_UPLOADED_SUCCESSFULLY,
        req.path,
      ),
    );
};
