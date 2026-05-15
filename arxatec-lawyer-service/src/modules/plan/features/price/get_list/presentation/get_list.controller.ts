import type { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { HttpStatusCodes, PLANS_MESSAGES } from '../../../../../../constants';
import { getListService } from './get_list.service';
import { GetListSchema } from '../domain/get_list.schema';

export async function getListController(req: Request, res: Response) {
  await getAuthenticatedUser(req);

  // Note: For prices, we might want to list all prices of a plan
  // If plan_id is in query or params
  const { plan_id } = GetListSchema.parse(req.query);

  const prices = await getListService(plan_id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        PLANS_MESSAGES.PRICE_LISTED_SUCCESSFULLY,
        req.path,
        prices,
      ),
    );
}
