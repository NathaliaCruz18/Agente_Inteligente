import { Request, Response } from 'express';
import { UpdateTitleParamsSchema, UpdateTitleQuerySchema } from '../domain/update_title.schema';
import { updateTitleService } from './update_title.service';
import { getAuthenticatedUser, buildHttpResponse } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

export async function updateTitleController(req: Request, res: Response): Promise<Response> {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const { id } = UpdateTitleParamsSchema.parse(req.params);
  const { query } = UpdateTitleQuerySchema.parse(req.query);
  const result = await updateTitleService(id, workspace.id, query);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        ASSISTANT_MESSAGES.CONVERSATION_UPDATED_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}
