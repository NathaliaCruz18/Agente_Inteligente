import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser, getWorkspaceAccess } from '../../../../../utils';
import { CALENDAR_MESSAGES, HttpStatusCodes } from '../../../../../constants';
import { UpdateParamsSchema, UpdateSchema } from '../domain/update.schema';
import { updateService } from './update.service';

export async function updateController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const { id } = UpdateParamsSchema.parse(req.params);
  const request = UpdateSchema.parse(req.body);
  await updateService(id, request, user, workspace);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CALENDAR_MESSAGES.EVENT_UPDATED_SUCCESSFULLY,
        req.path,
      ),
    );
}
