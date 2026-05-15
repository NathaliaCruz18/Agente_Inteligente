import { Request, Response } from 'express';
import { HttpStatusCodes } from '../../../../../../constants';
import { buildHttpResponse } from '../../../../../../utils';
import { RequestSchema } from '../domain/request.schema';
import { requestService } from './request.service';

export async function requestController(req: Request, res: Response): Promise<Response> {
  const data = RequestSchema.parse(req.body);
  const response = await requestService(data);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(buildHttpResponse(HttpStatusCodes.OK.code, response.message, req.path));
}
