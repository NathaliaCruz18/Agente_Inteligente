import type { Request, Response } from 'express';

import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { CASE_TIMELINE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

import { UpdateSchema } from '../domain/update.schema';
import { updateService } from './update.service';

export async function updateController(req: Request, res: Response): Promise<Response> {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const payload = UpdateSchema.parse({
    case_id: req.params.case_id,
    case_timeline_id: req.params.case_timeline_id,
    ...req.body,
  });

  await updateService(payload, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CASE_TIMELINE_MESSAGES.CASE_TIMELINE_UPDATED_SUCCESSFULLY,
        req.path,
      ),
    );
}
