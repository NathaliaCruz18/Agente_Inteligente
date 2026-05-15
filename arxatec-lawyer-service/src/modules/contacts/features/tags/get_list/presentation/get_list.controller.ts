import type { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser, getWorkspaceAccess } from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { getListTagsService } from './get_list.service';

export async function getListTagsController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const result = await getListTagsService(workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CONTACTS_MESSAGES.CONTACT_TAGS_LISTED_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}
