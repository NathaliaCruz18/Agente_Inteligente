import type { Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { CASE_TIMELINE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { CreateSchema } from '../domain/create.schema';
import { createService } from './create.service';

export async function createController(req: Request, res: Response): Promise<Response> {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const payload = CreateSchema.parse({
    case_id: req.params.case_id,
    ...req.body,
  });

  await createService(payload, workspace.id);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        CASE_TIMELINE_MESSAGES.CASE_TIMELINE_CREATED_SUCCESSFULLY,
        req.path,
      ),
    );
}
