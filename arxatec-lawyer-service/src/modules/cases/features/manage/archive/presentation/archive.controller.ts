import type { Response, Request } from 'express';
import { archiveService } from './archive.service';
import { ArchiveSchema } from '../domain/archive.schema';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { CASES_MANAGE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

export async function archiveController(req: Request, res: Response): Promise<Response> {
  const { id } = ArchiveSchema.parse(req.params);
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  await archiveService(id, user.id, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CASES_MANAGE_MESSAGES.CASE_ARCHIVED_SUCCESSFULLY,
        req.path,
      ),
    );
}