import type { RequestHandler } from 'express';

import { HttpStatusCodes, WORKSPACES_MESSAGES } from '../../../constants';
import { PLANS_MIDDLEWARE_MESSAGES } from '../../../constants/messages/middlewares/plans';
import { logger } from '../../../config/logger';
import type { AuthenticatedRequest } from '../../../types';
import { buildHttpResponse } from '../../../utils';
import { resolveWorkspacePlanContext } from '../../../utils/plan_policy';

function toLoggerError(error: unknown): { err: Error } | { err: unknown } {
  if (error instanceof Error) return { err: error };
  return { err: error };
}

export const attachWorkspacePlanContext: RequestHandler = async (req, res, next) => {
  try {
    const authenticatedRequest = req as AuthenticatedRequest;

    const workspaceId = authenticatedRequest.workspace?.id;

    if (!workspaceId) {
      return res
        .status(HttpStatusCodes.FORBIDDEN.code)
        .json(
          buildHttpResponse(
            HttpStatusCodes.FORBIDDEN.code,
            PLANS_MIDDLEWARE_MESSAGES.PLAN_CONTEXT_REQUIRED_ERROR,
            req.path,
          ),
        );
    }

    const planContext = await resolveWorkspacePlanContext(workspaceId);

    if (!planContext) {
      return res
        .status(HttpStatusCodes.FORBIDDEN.code)
        .json(
          buildHttpResponse(
            HttpStatusCodes.FORBIDDEN.code,
            WORKSPACES_MESSAGES.WORKSPACE_PLAN_NOT_FOUND,
            req.path,
          ),
        );
    }

    authenticatedRequest.plan = planContext;

    return next();
  } catch (error) {
    logger.error(toLoggerError(error), 'Error in attachWorkspacePlanContext');

    return res
      .status(HttpStatusCodes.INTERNAL_SERVER_ERROR.code)
      .json(
        buildHttpResponse(
          HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
          PLANS_MIDDLEWARE_MESSAGES.INTERNAL_SERVER_ERROR,
          req.path,
        ),
      );
  }
};
