import { CASES_NOTES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { Request, Response } from 'express';
import { GetSchema } from '../domain/get.schema';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { getService } from './get.service';

export const getController = async (req: Request, res: Response) => {
  await getAuthenticatedUser(req);
  const { id } = GetSchema.parse(req.params);
  const workspace = await getWorkspaceAccess(req);
  const result = await getService(id, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CASES_NOTES_MESSAGES.NOTE_GET_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
};
