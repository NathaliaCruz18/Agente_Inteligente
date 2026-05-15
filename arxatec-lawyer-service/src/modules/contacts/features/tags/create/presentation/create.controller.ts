import type { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser, getWorkspaceAccess } from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { CreateTagSchema } from '../domain/create.schema';
import { createTagService } from './create.service';

export async function createTagController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const body = CreateTagSchema.parse(req.body);
  const created = await createTagService(workspace.id, body);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        CONTACTS_MESSAGES.CONTACT_TAG_CREATED_SUCCESSFULLY,
        req.path,
        created,
      ),
    );
}
