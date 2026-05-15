import { Request, Response } from 'express';
import { GetListSchema } from '../domain/get_list.schema';
import { getListService } from './get_list.service';
import { buildHttpResponse } from '../../../../../../utils';
import { HttpStatusCodes, DOCUMENTS_FOLDERS_MESSAGES } from '../../../../../../constants';

export async function getListController(req: Request, res: Response) {
  const query = GetListSchema.parse(req.query);
  const result = await getListService(query);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        DOCUMENTS_FOLDERS_MESSAGES.LIST_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}