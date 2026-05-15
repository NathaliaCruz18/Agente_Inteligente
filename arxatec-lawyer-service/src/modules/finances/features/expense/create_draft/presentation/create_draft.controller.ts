import type { Request, Response } from 'express';
import { HttpStatusCodes, FINANCES_MESSAGES } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { createDraftService } from './create_draft.service';

export async function createDraftController(req: Request, res: Response): Promise<Response> {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const result = await createDraftService(workspace.id, user.id);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        FINANCES_MESSAGES.EXPENSE_DRAFT_CREATED,
        req.path,
        result,
      ),
    );
}
