import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { HttpStatusCodes, USER_MESSAGES } from '../../../../../../constants';
import { ChangePasswordSchema } from '../domain/change_password.schema';
import { changePasswordService } from './change_password.service';

export async function changePasswordController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const request = ChangePasswordSchema.parse(req.body);

  await changePasswordService(user.id, request);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        USER_MESSAGES.PASSWORD_CHANGED_SUCCESSFULLY,
        req.path,
      ),
    );
}
