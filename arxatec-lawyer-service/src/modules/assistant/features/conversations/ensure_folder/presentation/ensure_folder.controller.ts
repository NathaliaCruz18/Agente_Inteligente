import { Request, Response } from 'express';
import { GetSchema } from '../../get/domain/get.schema';
import { ensureFolderService } from './ensure_folder.service';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

export async function ensureFolderController(req: Request, res: Response): Promise<Response> {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const { id } = GetSchema.parse(req.params);
  const body = await ensureFolderService(id, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        ASSISTANT_MESSAGES.ASSISTANT_FOLDER_ENSURED,
        req.path,
        body,
      ),
    );
}
