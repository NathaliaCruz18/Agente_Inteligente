import { Request, Response } from 'express';
import { getService } from './get_public.service';
import { buildHttpResponse } from '../../../../../../utils';
import { HttpStatusCodes, USER_MESSAGES } from '../../../../../../constants';
import { getPublicSchema } from '../domain/get_public.schema';

export async function getPublicController(req: Request, res: Response): Promise<Response> {
  const { id } = getPublicSchema.parse(req.params);
  const data = await getService(id);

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
