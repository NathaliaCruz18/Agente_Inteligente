import type { Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { CASE_TIMELINE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { GetSchema } from '../domain/get.schema';
import { getService } from './get.service';

export async function getController(req: Request, res: Response): Promise<Response> {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const payload = GetSchema.parse({
    case_id: req.params.case_id,
    case_timeline_id: req.params.case_timeline_id,
  });

  const result = await getService(payload, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CASE_TIMELINE_MESSAGES.CASE_TIMELINE_GET_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}
