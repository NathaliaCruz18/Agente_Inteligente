import { Request, Response } from 'express';
import { HttpStatusCodes } from '../../../../../../constants';
import { buildHttpResponse } from '../../../../../../utils';
import { ResendSchema } from '../domain/resend.schema';
import { resendService } from './resend.service';

export async function resendController(req: Request, res: Response): Promise<Response> {
  const data = ResendSchema.parse(req.body);
  const { message } = await resendService(data);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(buildHttpResponse(HttpStatusCodes.OK.code, message, req.path));
}