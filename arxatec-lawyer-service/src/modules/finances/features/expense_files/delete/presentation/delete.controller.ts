import { Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { HttpStatusCodes, FINANCES_MESSAGES } from '../../../../../../constants';
import { DeleteExpenseFileSchema } from '../domain/delete.schema';
import { deleteExpenseFileService } from './delete.service';

export const deleteExpenseFileController = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const request = DeleteExpenseFileSchema.parse(req.params);
  await deleteExpenseFileService(request, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        FINANCES_MESSAGES.EXPENSE_FILE_DELETED_SUCCESSFULLY,
        req.path,
      ),
    );
};
