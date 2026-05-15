import { Request, Response } from 'express';
import { EmailLoginSchema } from '../domain/email_login.schema';
import { buildHttpResponse } from '../../../../../utils';
import { AUTH_MESSAGES, HttpStatusCodes } from '../../../../../constants';
import { emailLoginService } from './email_login.service';

export async function emailLoginController(req: Request, res: Response): Promise<Response> {
  const data = EmailLoginSchema.parse(req.body);
  const result = await emailLoginService(data);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(HttpStatusCodes.OK.code, AUTH_MESSAGES.SUCCESSFUL_LOGIN, req.path, result),
    );
}
