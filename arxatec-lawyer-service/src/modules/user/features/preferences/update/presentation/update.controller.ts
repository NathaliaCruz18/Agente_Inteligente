import type { Request, Response } from 'express';
import { UpdatePreferencesSchema } from '../domain/update.schema';
import { updatePreferencesService } from './update.service';
import { getAuthenticatedUser, buildHttpResponse } from '../../../../../../utils';
import { HttpStatusCodes, USER_MESSAGES } from '../../../../../../constants';

export async function updatePreferencesController(req: Request, res: Response): Promise<Response> {
  const updateRequest = UpdatePreferencesSchema.parse(req.body);
  const authUser = await getAuthenticatedUser(req);
  const data = await updatePreferencesService(authUser.id, updateRequest);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        USER_MESSAGES.USER_PREFERENCES_UPDATED_SUCCESSFULLY,
        req.path,
        data,
      ),
    );
}
