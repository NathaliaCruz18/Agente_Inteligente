import type { Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import {
  CreateCustomFieldBodySchema,
  CreateCustomFieldParamsSchema,
} from '../domain/create.schema';
import { createCustomFieldService } from './create.service';

export async function createCustomFieldController(
  req: Request,
  res: Response,
): Promise<Response> {
  await getAuthenticatedUser(req);

  const workspace = await getWorkspaceAccess(req);
  const params = CreateCustomFieldParamsSchema.parse(req.params);
  const body = CreateCustomFieldBodySchema.parse(req.body);

  const created = await createCustomFieldService(workspace.id, params, body);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        CONTACTS_MESSAGES.CUSTOM_FIELD_CREATED_SUCCESSFULLY,
        req.path,
        { custom_field: created },
      ),
    );
}