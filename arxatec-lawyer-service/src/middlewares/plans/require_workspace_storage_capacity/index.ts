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
import { assertStorageLimit } from '../../../utils/plan_policy';

export const requireWorkspaceStorageCapacity: RequestHandler = async (req, res, next) => {
  try {
    const authenticatedRequest = req as AuthenticatedRequest;

    const workspaceId = authenticatedRequest.workspace?.id;
    const plan = authenticatedRequest.plan;
    const fileSize = req.file?.size;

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

    if (fileSize === undefined) {
      return res
        .status(HttpStatusCodes.BAD_REQUEST.code)
        .json(
          buildHttpResponse(
            HttpStatusCodes.BAD_REQUEST.code,
            PLANS_MIDDLEWARE_MESSAGES.STORAGE_FILE_REQUIRED_ERROR,
            req.path,
          ),
        );
    }

    const workspace = await prisma.workspaces.findUnique({
      where: { id: workspaceId },
      select: {
        storage_used: true,
      },
    });

    if (!workspace) {
      return res
        .status(HttpStatusCodes.INTERNAL_SERVER_ERROR.code)
        .json(
          buildHttpResponse(
            HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
            PLANS_MIDDLEWARE_MESSAGES.STORAGE_CAPACITY_VALIDATION_ERROR,
            req.path,
          ),
        );
    }

    assertStorageLimit({
      currentStorageBytes: BigInt(workspace.storage_used),
      incomingBytes: BigInt(fileSize),
      storageLimitBytes: BigInt(plan.storage_limit),
    });

    return next();
  } catch (error) {
    logger.error({ err: error }, 'Error in requireWorkspaceStorageCapacity');

    if (error instanceof AppError) {
      return res
        .status(error.statusCode)
        .json(
          buildHttpResponse(error.statusCode, error.message, req.path, undefined, {
            code: PLAN_CAPACITY_CODES.WORKSPACE_STORAGE_LIMIT,
          }),
        );
    }

    return res
      .status(HttpStatusCodes.INTERNAL_SERVER_ERROR.code)
      .json(
        buildHttpResponse(
          HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
          PLANS_MIDDLEWARE_MESSAGES.STORAGE_CAPACITY_VALIDATION_ERROR,
          req.path,
        ),
      );
  }
};
