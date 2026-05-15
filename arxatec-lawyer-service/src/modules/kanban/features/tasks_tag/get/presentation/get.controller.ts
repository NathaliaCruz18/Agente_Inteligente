import type { Request, Response } from 'express';
import { HttpStatusCodes, KANBAN_TAGS_MESSAGES } from '../../../../../../constants';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { GetSchema } from '../domain/get.schema';
import { getService } from './get.service';

export async function getController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const payload = GetSchema.parse(req.params);

  const tag = await getService(payload, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(HttpStatusCodes.OK.code, KANBAN_TAGS_MESSAGES.TAG_FOUND, req.path, tag),
    );
}
