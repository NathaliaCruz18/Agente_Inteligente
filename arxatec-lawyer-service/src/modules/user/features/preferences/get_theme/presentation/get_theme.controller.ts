import type { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { HttpStatusCodes, USER_MESSAGES } from '../../../../../../constants';
import { getThemeService } from './get_theme.service';

export async function getThemeController(req: Request, res: Response): Promise<Response> {
  const currentUser = await getAuthenticatedUser(req);
  const data = await getThemeService(currentUser.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        USER_MESSAGES.USER_PREFERENCES_GET_SUCCESSFULLY,
        req.path,
        data,
      ),
    );
}
