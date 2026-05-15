import { Request, Response } from 'express';
import { HttpStatusCodes, KANBAN_COLUMNS_MESSAGES } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser, getWorkspaceAccess } from '../../../../../../utils';
import { CreateParametersSchema, CreateSchema } from '../domain/create.schema';
import { createService } from './create.service';

export async function createController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const params = CreateParametersSchema.parse(req.params);
  const body = CreateSchema.parse(req.body);
  await createService(params.id, body, workspace.id);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        KANBAN_COLUMNS_MESSAGES.COLUMN_CREATED,
        req.path,
      ),
    );
}
