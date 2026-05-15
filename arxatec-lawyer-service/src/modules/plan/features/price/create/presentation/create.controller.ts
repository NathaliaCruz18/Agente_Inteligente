import type { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { HttpStatusCodes, PLANS_MESSAGES } from '../../../../../../constants';
import { CreateSchema } from '../domain/create.schema';
import { createService } from './create.service';

export async function createController(req: Request, res: Response) {
  await getAuthenticatedUser(req);

  const payload = CreateSchema.parse(req.body);

  await createService(payload);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        PLANS_MESSAGES.PRICE_CREATED_SUCCESSFULLY,
        req.path,
      ),
    );
}
