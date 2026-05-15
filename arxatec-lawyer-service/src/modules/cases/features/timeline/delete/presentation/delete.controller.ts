import type { Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { CASE_TIMELINE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { DeleteSchema } from '../domain/delete.schema';
import { deleteService } from './delete.service';

export async function deleteController(req: Request, res: Response): Promise<Response> {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const payload = DeleteSchema.parse({
    case_id: req.params.case_id,
    case_timeline_id: req.params.case_timeline_id,
  });

  await deleteService(payload, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CASE_TIMELINE_MESSAGES.CASE_TIMELINE_DELETED_SUCCESSFULLY,
        req.path,
      ),
    );
}
