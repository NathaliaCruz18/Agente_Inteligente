import { Request, Response } from 'express';
import { GetSchema } from '../domain/get.schema';
import { getService } from './get.service';
import { buildHttpResponse } from '../../../../../../utils';
import {
  HttpStatusCodes,
  DOCUMENTS_FOLDERS_MESSAGES,
} from '../../../../../../constants';

export async function getController(req: Request, res: Response) {
  const params = GetSchema.parse(req.params);

  const result = await getService(params.document_id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        DOCUMENTS_FOLDERS_MESSAGES.DOCUMENT_GET_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}