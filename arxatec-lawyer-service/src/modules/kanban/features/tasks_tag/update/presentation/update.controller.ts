import type { Request, Response } from 'express';
import { HttpStatusCodes, KANBAN_TAGS_MESSAGES } from '../../../../../../constants';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { UpdateParamsSchema, UpdateSchema } from '../domain/update.schema';
import { updateService } from './update.service';

export async function updateController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const params = UpdateParamsSchema.parse(req.params);
  const payload = UpdateSchema.parse(req.body);

  await updateService(payload, params.tag_id, params.space_id, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(buildHttpResponse(HttpStatusCodes.OK.code, KANBAN_TAGS_MESSAGES.TAG_UPDATED, req.path));
}
