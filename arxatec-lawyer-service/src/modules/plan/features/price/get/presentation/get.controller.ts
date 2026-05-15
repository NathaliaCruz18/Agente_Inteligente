import type { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { HttpStatusCodes, PLANS_MESSAGES } from '../../../../../../constants';
import { getService } from './get.service';
import { GetSchema } from '../domain/get.schema';

export async function getController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const { id } = GetSchema.parse(req.params);

  const price = await getService(id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        PLANS_MESSAGES.PRICE_FETCHED_SUCCESSFULLY,
        req.path,
        price,
      ),
    );
}
