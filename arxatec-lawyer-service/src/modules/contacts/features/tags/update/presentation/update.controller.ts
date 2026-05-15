import type { Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { UpdateTagParamsSchema, UpdateTagSchema } from '../domain/update.schema';
import { updateTagService } from './update.service';

export async function updateTagController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const params = UpdateTagParamsSchema.parse(req.params);
  const body = UpdateTagSchema.parse(req.body);
  const updated = await updateTagService(workspace.id, params, body);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CONTACTS_MESSAGES.CONTACT_TAG_UPDATED_SUCCESSFULLY,
        req.path,
        updated,
      ),
    );
}
