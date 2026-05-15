import { Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { HttpStatusCodes, FINANCES_MESSAGES } from '../../../../../../constants';
import { DeleteIncomeFileSchema } from '../domain/delete.schema';
import { deleteIncomeFileService } from './delete.service';

export const deleteIncomeFileController = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const request = DeleteIncomeFileSchema.parse(req.params);
  await deleteIncomeFileService(request, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        FINANCES_MESSAGES.INCOME_FILE_DELETED_SUCCESSFULLY,
        req.path,
      ),
    );
};
