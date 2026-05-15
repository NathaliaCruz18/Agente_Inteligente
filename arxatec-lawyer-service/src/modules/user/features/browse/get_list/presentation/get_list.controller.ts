import { Request, Response } from 'express';
import { HttpStatusCodes, LAWYER_MESSAGES } from '../../../../../../constants';
import { buildHttpResponse } from '../../../../../../utils';
import { GetListSchema } from '../domain/get_list.schema';
import { getListService } from './get_list.service';

export async function getListController(req: Request, res: Response) {
  const request = GetListSchema.parse(req.query);
  const result = await getListService(request);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        LAWYER_MESSAGES.LAWYER_LIST_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}
