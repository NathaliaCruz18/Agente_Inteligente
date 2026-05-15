import { Request, Response } from 'express';
import { getService } from './get.service';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { HttpStatusCodes, USER_MESSAGES } from '../../../../../../constants';

export async function getController(req: Request, res: Response): Promise<Response> {
  const currentUser = await getAuthenticatedUser(req);
  const currentUserId = currentUser.id;

  const data = await getService(currentUserId);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        USER_MESSAGES.USER_GET_SUCCESSFULLY,
        req.path,
        data,
      ),
    );
}
