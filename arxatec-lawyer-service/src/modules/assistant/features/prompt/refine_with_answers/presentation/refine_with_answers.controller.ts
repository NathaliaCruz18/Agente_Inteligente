import { Request, Response } from 'express';
import { RefineWithAnswersBodySchema } from '../domain/refine_with_answers.schema';
import { refineWithAnswersPromptService } from './refine_with_answers.service';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

export async function refineWithAnswersPromptController(
  req: Request,
  res: Response,
): Promise<Response> {
  await getAuthenticatedUser(req);
  await getWorkspaceAccess(req);
  const body = RefineWithAnswersBodySchema.parse(req.body);
  const result = await refineWithAnswersPromptService(body.query, body.questions);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        ASSISTANT_MESSAGES.PROMPT_REFINE_WITH_ANSWERS_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}
