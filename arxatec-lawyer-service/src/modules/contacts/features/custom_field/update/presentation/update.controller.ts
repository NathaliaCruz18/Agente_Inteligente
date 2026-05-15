import type { Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import {
  UpdateCustomFieldBodySchema,
  UpdateCustomFieldParamsSchema,
} from '../domain/update.schema';
import { updateCustomFieldService } from './update.service';

export async function updateCustomFieldController(
  req: Request,
  res: Response,
): Promise<Response> {
  await getAuthenticatedUser(req);

  const workspace = await getWorkspaceAccess(req);
  const params = UpdateCustomFieldParamsSchema.parse(req.params);
  const body = UpdateCustomFieldBodySchema.parse(req.body);

  const updated = await updateCustomFieldService(workspace.id, params, body);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CONTACTS_MESSAGES.CUSTOM_FIELD_UPDATED_SUCCESSFULLY,
        req.path,
        { custom_field: updated },
      ),
    );
}