import type { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { HttpStatusCodes, PLANS_MESSAGES } from '../../../../../../constants';
import { CreateSchema } from '../domain/create.schema';
import { createService } from './create.service';

export async function createController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  await getWorkspaceAccess(req);

  const payload = CreateSchema.parse({
    ...req.body,
  });

  await createService(payload);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        PLANS_MESSAGES.CREATED_SUCCESSFULLY,
        req.path,
      ),
    );
}
