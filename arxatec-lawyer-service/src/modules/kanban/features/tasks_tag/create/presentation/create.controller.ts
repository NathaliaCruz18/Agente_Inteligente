import type { Request, Response } from 'express';
import { HttpStatusCodes, KANBAN_TAGS_MESSAGES } from '../../../../../../constants';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { CreateParamsSchema, CreateSchema } from '../domain/create.schema';
import { createService } from './create.service';

export async function createController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const params = CreateParamsSchema.parse(req.params);
  const body = CreateSchema.parse(req.body);

  await createService(body, params.space_id, workspace.id);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(HttpStatusCodes.CREATED.code, KANBAN_TAGS_MESSAGES.TAG_CREATED, req.path),
    );
}
