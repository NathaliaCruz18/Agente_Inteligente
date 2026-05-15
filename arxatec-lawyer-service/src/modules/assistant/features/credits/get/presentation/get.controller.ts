import { Request, Response } from 'express';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { buildHttpResponse, getWorkspaceAccess } from '../../../../../../utils';
import { getCreditsService } from './get.service';

export const getCreditsController = async (req: Request, res: Response) => {
  const workspace = await getWorkspaceAccess(req);
  const credits = await getCreditsService(workspace.id);
  const response = buildHttpResponse(
    HttpStatusCodes.OK.code,
    ASSISTANT_MESSAGES.CREDITS_GET_SUCCESSFULLY,
    req.path,
    credits,
  );
  res.status(HttpStatusCodes.OK.code).json(response);
};
