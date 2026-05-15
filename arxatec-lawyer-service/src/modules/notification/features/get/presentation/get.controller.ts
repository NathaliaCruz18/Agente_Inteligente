import { Request, Response } from 'express';
import { HttpStatusCodes, NOTIFICATION_MESSAGES } from '../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../utils';
import { getService } from './get.service';

export async function getController(req: Request, res: Response): Promise<Response> {
  const user = await getAuthenticatedUser(req);
  const result = await getService(user.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        NOTIFICATION_MESSAGES.NOTIFICATION_GET_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}
