import type { Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { GetListCustomFieldsParamsSchema } from '../domain/get_list.schema';
import { getListCustomFieldsService } from './get_list.service';

export async function getListCustomFieldsController(
  req: Request,
  res: Response,
): Promise<Response> {
  await getAuthenticatedUser(req);

  const workspace = await getWorkspaceAccess(req);
  const params = GetListCustomFieldsParamsSchema.parse(req.params);

  const result = await getListCustomFieldsService(workspace.id, params.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CONTACTS_MESSAGES.CUSTOM_FIELDS_LISTED_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}