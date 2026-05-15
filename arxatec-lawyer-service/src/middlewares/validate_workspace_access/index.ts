import type { RequestHandler } from 'express';
import prisma from '../../config/prisma_client';
import {
  HttpStatusCodes,
  SNOWFLAKE_ID_REGEX,
  VALIDATE_WORKSPACE_ACCESS_MESSAGES,
} from '../../constants';
import { buildHttpResponse } from '../../utils';
import { AuthenticatedRequest } from '../../types';
import { logger } from '../../config/logger';

export const validateWorkspaceAccess: RequestHandler = async (req, res, next) => {
  try {
    // 1. Validate that the user is authenticated
    const authenticatedRequest = req as unknown as AuthenticatedRequest;
    if (!authenticatedRequest.user?.id) {
      return res
        .status(HttpStatusCodes.UNAUTHORIZED.code)
        .json(
          buildHttpResponse(
            HttpStatusCodes.UNAUTHORIZED.code,
            VALIDATE_WORKSPACE_ACCESS_MESSAGES.USER_NOT_AUTHENTICATED_ERROR,
            req.path,
          ),
        );
    }

    // 2. Extract workspace_id from the parameters
    const workspaceId = req.params.workspace_id;
    if (!workspaceId) {
      return res
        .status(HttpStatusCodes.BAD_REQUEST.code)
        .json(
          buildHttpResponse(
            HttpStatusCodes.BAD_REQUEST.code,
            VALIDATE_WORKSPACE_ACCESS_MESSAGES.WORKSPACE_ID_REQUIRED_ERROR,
            req.path,
          ),
        );
    }

    // 3. Validate Snowflake ID format
    if (!SNOWFLAKE_ID_REGEX.test(workspaceId as string)) {
      return res
        .status(HttpStatusCodes.BAD_REQUEST.code)
        .json(
          buildHttpResponse(
            HttpStatusCodes.BAD_REQUEST.code,
            VALIDATE_WORKSPACE_ACCESS_MESSAGES.WORKSPACE_ID_INVALID_FORMAT_ERROR,
            req.path,
          ),
        );
    }

    // 4. Validate that the workspace exists and get the real ID
    const workspace = await prisma.workspaces.findUnique({
      where: { public_id: workspaceId as string },
      select: { id: true, name: true },
    });

    if (!workspace) {
      return res
        .status(HttpStatusCodes.NOT_FOUND.code)
        .json(
          buildHttpResponse(
            HttpStatusCodes.NOT_FOUND.code,
            VALIDATE_WORKSPACE_ACCESS_MESSAGES.WORKSPACE_NOT_FOUND_ERROR,
            req.path,
          ),
        );
    }

    // 5. Validate that the user is a member of the workspace (using the real ID)
    const userId = authenticatedRequest.user.id;
    const workspaceMember = await prisma.workspace_member.findFirst({
      where: {
        workspace_id: workspace.id,
        user_id: userId,
      },
      select: {
        id: true,
        role: true,
      },
    });

    if (!workspaceMember) {
      return res
        .status(HttpStatusCodes.FORBIDDEN.code)
        .json(
          buildHttpResponse(
            HttpStatusCodes.FORBIDDEN.code,
            VALIDATE_WORKSPACE_ACCESS_MESSAGES.WORKSPACE_ACCESS_DENIED_ERROR,
            req.path,
          ),
        );
    }

    // 6. Add the workspace to the request
    authenticatedRequest.workspace = {
      id: workspace.id,
      name: workspace.name,
      role: workspaceMember.role,
    };

    next();
  } catch {
    logger.error('Error al validar el workspace access');
    return res
      .status(HttpStatusCodes.INTERNAL_SERVER_ERROR.code)
      .json(
        buildHttpResponse(
          HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
          VALIDATE_WORKSPACE_ACCESS_MESSAGES.INTERNAL_SERVER_ERROR,
          req.path,
        ),
      );
  }
};
