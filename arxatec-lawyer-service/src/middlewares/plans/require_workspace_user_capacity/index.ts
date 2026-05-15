import type { RequestHandler } from 'express';
import prisma from '../../../config/prisma_client';
import { HttpStatusCodes, PLAN_CAPACITY_CODES, PLANS_MIDDLEWARE_MESSAGES } from '../../../constants';
import { buildHttpResponse, AppError } from '../../../utils';
import { logger } from '../../../config/logger';
import type { AuthenticatedRequest } from '../../../types';
import { INVITATION_STATUS } from '../../../types';
import { assertMaxUsersLimit } from '../../../utils/plan_policy';

export const requireWorkspaceUserCapacity: RequestHandler = async (req, res, next) => {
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

    const [membersCount, pendingInvitationsCount] = await Promise.all([
      prisma.workspace_member.count({
        where: { workspace_id: workspaceId },
      }),
      prisma.workspace_invitations.count({
        where: {
          workspace_id: workspaceId,
          status: INVITATION_STATUS.PENDING,
        },
      }),
    ]);

    assertMaxUsersLimit({
      currentUsers: membersCount,
      pendingInvitations: pendingInvitationsCount,
      maxUsers: plan.max_users,
    });

    return next();
  } catch (error) {
    logger.error({ err: error }, 'Error in requireWorkspaceUserCapacity');

    if (error instanceof AppError) {
      return res
        .status(error.statusCode)
        .json(buildHttpResponse(error.statusCode, error.message, req.path, undefined, { code: PLAN_CAPACITY_CODES.WORKSPACE_USERS_LIMIT }));
    }

    return res
      .status(HttpStatusCodes.INTERNAL_SERVER_ERROR.code)
      .json(
        buildHttpResponse(
          HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
          PLANS_MIDDLEWARE_MESSAGES.WORKSPACE_USER_CAPACITY_VALIDATION_ERROR,
          req.path,
        ),
      );
  }
};
