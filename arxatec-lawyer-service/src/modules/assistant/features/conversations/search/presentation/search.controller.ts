import { Request, Response } from 'express';
import { SearchSchema } from '../domain/search.schema';
import { searchService } from './search.service';
import { getAuthenticatedUser, buildHttpResponse } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

export async function searchController(req: Request, res: Response): Promise<Response> {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const body = SearchSchema.parse(req.body);
  const result = await searchService(workspace.id, body, user.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        ASSISTANT_MESSAGES.CONVERSATION_SEARCH_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}
