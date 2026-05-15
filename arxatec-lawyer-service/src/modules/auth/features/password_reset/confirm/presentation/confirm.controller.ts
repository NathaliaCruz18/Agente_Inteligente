import { Request, Response } from 'express';
import { confirmService } from './confirm.service';
import { HttpStatusCodes } from '../../../../../../constants';
import { buildHttpResponse } from '../../../../../../utils';
import { ConfirmSchema } from '../domain/confirm.schema';

export async function confirmController(req: Request, res: Response) {
  const data = ConfirmSchema.parse(req.body);
  const result = await confirmService(data);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(buildHttpResponse(HttpStatusCodes.CREATED.code, result.message, req.path));
}
