import type { Express, Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { updateService } from './update.service';
import { UpdateParamsSchema, UpdateSchema } from '../domain/update.schema';

export async function updateController(req: Request, res: Response): Promise<Response> {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const params = UpdateParamsSchema.parse(req.params);
  const body = UpdateSchema.parse(req.body);
  const avatar = req.file as Express.Multer.File | undefined;

  await updateService(workspace.id, params, body, avatar);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CONTACTS_MESSAGES.CONTACT_UPDATED_SUCCESSFULLY,
        req.path,
      ),
    );
}