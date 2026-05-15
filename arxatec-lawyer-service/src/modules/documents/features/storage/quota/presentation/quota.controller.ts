import { Request, Response } from 'express';
import { quotaService } from './quota.service';
import { buildHttpResponse, getWorkspaceAccess } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

export const quotaController = async (req: Request, res: Response) => {
  const workspace = await getWorkspaceAccess(req);
  const quota = await quotaService(workspace.id);
  const response = buildHttpResponse(
    HttpStatusCodes.OK.code,
    DOCUMENTS_FOLDERS_MESSAGES.STORAGE_GET_SUCCESSFULLY,
    undefined,
    quota,
  );
  res.status(HttpStatusCodes.OK.code).json(response);
};
