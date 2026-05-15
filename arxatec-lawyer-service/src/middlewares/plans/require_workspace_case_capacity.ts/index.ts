import type { RequestHandler } from 'express';
import prisma from '../../../config/prisma_client';
import {
  HttpStatusCodes,
  PLAN_CAPACITY_CODES,
  PLANS_MIDDLEWARE_MESSAGES,
} from '../../../constants';
import { AppError, buildHttpResponse } from '../../../utils';
import { logger } from '../../../config/logger';
import type { AuthenticatedRequest } from '../../../types';
import { assertCasesLimit } from '../../../utils/plan_policy';

export const requireWorkspaceCaseCapacity: RequestHandler = async (req, res, next) => {
  try {
    const authenticatedRequest = req as AuthenticatedRequest;

    const workspaceId = authenticatedRequest.workspace?.id;
    const plan = authenticatedRequest.plan;

    if (!workspaceId || !plan) {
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

    const casesCount = await prisma.cases.count({
      where: {
        workspace_id: workspaceId,
        archived: false,
      },
    });

    assertCasesLimit({
      currentCases: casesCount,
      casesLimit: plan.cases_limit,
    });

    return next();
  } catch (error) {
    logger.error({ err: error }, 'Error in requireWorkspaceCaseCapacity');

    if (error instanceof AppError) {
      return res
        .status(error.statusCode)
        .json(
          buildHttpResponse(error.statusCode, error.message, req.path, undefined, {
            code: PLAN_CAPACITY_CODES.WORKSPACE_CASES_LIMIT,
          }),
        );
    }

    return res
      .status(HttpStatusCodes.INTERNAL_SERVER_ERROR.code)
      .json(
        buildHttpResponse(
          HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
          PLANS_MIDDLEWARE_MESSAGES.WORKSPACE_CASE_CAPACITY_VALIDATION_ERROR,
          req.path,
        ),
      );
  }
};
