import { Request, Response } from 'express';
import { UpdateHourSchema, UpdateHourParamsSchema } from '../domain/update_hour.schema';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../utils';
import { CALENDAR_MESSAGES, HttpStatusCodes } from '../../../../../constants';
import { updateHourService } from './update_hour.service';
import { getWorkspaceAccess } from '../../../../../utils/workspace_access';

export async function updateHourController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const { id } = UpdateHourParamsSchema.parse(req.params);
  const request = UpdateHourSchema.parse(req.body);
  await updateHourService(id, request, user, workspace);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CALENDAR_MESSAGES.EVENT_HOUR_UPDATED_SUCCESSFULLY,
        req.path,
      ),
    );
}
