import { Request, Response } from 'express';
import { CreateSchema } from '../domain/create.schema';
import { HttpStatusCodes } from '../../../../../../constants/http_status_codes';
import { createService } from './create.service';
import { getAuthenticatedUser, buildHttpResponse } from '../../../../../../utils';
import { WORKSPACES_MESSAGES } from '../../../../../../constants';

export async function createController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const request = CreateSchema.parse(req.body);
  const workspace = await createService(request, user);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        WORKSPACES_MESSAGES.WORKSPACE_CREATED_SUCCESSFULLY,
        req.path,
        workspace.public_id,
      ),
    );
}
