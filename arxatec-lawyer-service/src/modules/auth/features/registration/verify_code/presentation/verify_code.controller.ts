import { Request, Response } from 'express';
import { HttpStatusCodes } from '../../../../../../constants';
import { buildHttpResponse } from '../../../../../../utils';
import { VerifyCodeSchema } from '../domain/verify_code.schema';
import { verifyCodeService } from './verify_code.service';

export async function verifyCodeController(req: Request, res: Response): Promise<Response> {
  const data = VerifyCodeSchema.parse(req.body);
  const result = await verifyCodeService(data);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(buildHttpResponse(HttpStatusCodes.CREATED.code, result.message, req.path));
}
