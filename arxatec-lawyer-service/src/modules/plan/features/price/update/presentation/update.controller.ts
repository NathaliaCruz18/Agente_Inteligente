import type { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { HttpStatusCodes, PLANS_MESSAGES } from '../../../../../../constants';
import { UpdateSchema, UpdateParamsSchema } from '../domain/update.schema';
import { updateService } from './update.service';

export async function updateController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const { id } = UpdateParamsSchema.parse(req.params);

  const payload = UpdateSchema.parse(req.body);

  await updateService(id, payload);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        PLANS_MESSAGES.PRICE_UPDATED_SUCCESSFULLY,
        req.path,
      ),
    );
}
