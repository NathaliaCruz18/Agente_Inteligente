import type { Request, Response } from 'express';
import { buildHttpResponse } from '../../../../../../utils';
import { HttpStatusCodes, PLANS_MESSAGES } from '../../../../../../constants';
import { getListService } from './get_list.service';

export async function getListController(req: Request, res: Response) {
  const plans = await getListService();

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        PLANS_MESSAGES.LISTED_SUCCESSFULLY,
        req.path,
        plans,
      ),
    );
}
