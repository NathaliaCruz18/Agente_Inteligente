import { Request, Response } from 'express';
import { CreateSchema } from '../domain/create.schema';
import { HttpStatusCodes } from '../../../../../constants/http_status_codes';
import { createService } from './create.service';
import { getAuthenticatedUser, buildHttpResponse } from '../../../../../utils';
import { CALENDAR_MESSAGES } from '../../../../../constants';
import { getWorkspaceAccess } from '../../../../../utils/workspace_access';

export async function createController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const request = CreateSchema.parse(req.body);
  await createService(request, user, workspace);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        CALENDAR_MESSAGES.EVENT_CREATED_SUCCESSFULLY,
        req.path,
      ),
    );
}
