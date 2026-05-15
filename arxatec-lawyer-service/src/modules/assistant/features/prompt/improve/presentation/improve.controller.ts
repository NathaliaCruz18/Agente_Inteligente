import { Request, Response } from 'express';
import { ImprovePromptBodySchema } from '../domain/improve.schema';
import { improvePromptService } from './improve.service';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

export async function improvePromptController(req: Request, res: Response): Promise<Response> {
  await getAuthenticatedUser(req);
  await getWorkspaceAccess(req);
  const body = ImprovePromptBodySchema.parse(req.body);
  const result = await improvePromptService(body.query);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        ASSISTANT_MESSAGES.PROMPT_IMPROVE_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}
