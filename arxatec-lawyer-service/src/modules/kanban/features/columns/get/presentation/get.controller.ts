import { Request, Response } from 'express';
import { HttpStatusCodes, KANBAN_COLUMNS_MESSAGES } from '../../../../../../constants';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { getService } from './get.service';
import { GetParametersSchema, GetSchema } from '../domain/get.schema';

export async function getController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const params = GetParametersSchema.parse(req.params);
  const request = GetSchema.parse(req.query);
  const result = await getService(params.id, request, workspace.id, user.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        KANBAN_COLUMNS_MESSAGES.COLUMNS_FETCHED_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}
