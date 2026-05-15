import type { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { HttpStatusCodes, PLANS_MESSAGES } from '../../../../../../constants';
import { deleteService } from './delete.service';
import { DeleteSchema } from '../domain/delete.schema';

export async function deleteController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const { id } = DeleteSchema.parse(req.params);

  await deleteService(id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        PLANS_MESSAGES.PRICE_DELETED_SUCCESSFULLY,
        req.path,
      ),
    );
}
