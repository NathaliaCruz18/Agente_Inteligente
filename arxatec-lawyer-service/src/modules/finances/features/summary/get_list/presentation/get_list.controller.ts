import type { Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { FINANCES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { getListService } from './get_list.service';
import { GetListSchema } from '../domain/get_list.schema';

export async function getListController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const query = GetListSchema.parse(req.query);
  const result = await getListService(query, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        FINANCES_MESSAGES.SUMMARY_RETRIEVED_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}
