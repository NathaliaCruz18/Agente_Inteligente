import type { Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { CASE_ENTITY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { UpdateSchema } from '../domain/update.schema';
import { updateService } from './update.service';

export async function updateController(req: Request, res: Response): Promise<Response> {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const payload = UpdateSchema.parse({
    case_id: req.params.case_id,
    entity_id: req.params.entity_id,
    ...req.body,
  });
  await updateService(payload, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CASE_ENTITY_MESSAGES.CASE_ENTITY_UPDATED_SUCCESSFULLY,
        req.path,
      ),
    );
}
