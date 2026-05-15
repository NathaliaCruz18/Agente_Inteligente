import type { Request } from 'express';
import prisma from '../../config/prisma_client';
import { AppError } from '../../utils/errors';
import { HttpStatusCodes, SNOWFLAKE_ID_REGEX, WORKSPACE_ACCESS_MESSAGES } from '../../constants/';
import { RequestWorkspace } from '../../types';
import { getUser } from '../authenticated_user';

/**
 * Validates that the workspace ID is a valid Snowflake ID
 */
function validateWorkspaceId(workspaceId: string): void {
  if (!SNOWFLAKE_ID_REGEX.test(workspaceId)) {
    throw new AppError(
      WORKSPACE_ACCESS_MESSAGES.WORKSPACE_ID_INVALID_FORMAT_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }
}

/**
 * Extracts and validates workspace ID from the request parameters
 */
export function getWorkspaceId(req: Request): string {
  const workspaceId = req.params.workspace_id;

  if (!workspaceId) {
    throw new AppError(
      WORKSPACE_ACCESS_MESSAGES.WORKSPACE_ID_REQUIRED_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  validateWorkspaceId(workspaceId as string);

  return workspaceId as string;
}

/**
 * Gets and validates a workspace from the database using public_id
 */
export async function getWorkspace(req: Request): Promise<{ id: string; name: string }> {
  const workspacePublicId = getWorkspaceId(req);

  const workspace = await prisma.workspaces.findUniqueOrThrow({
    where: { public_id: workspacePublicId },
    select: { id: true, name: true },
  });

  return {
    id: workspace.id,
    name: workspace.name,
  };
}

/**
 * Gets and validates workspace access for the authenticated user using public_id
 */
export async function getWorkspaceAccess(req: Request): Promise<RequestWorkspace> {
  // Validate that the user is authenticated
  const user = getUser(req);

  // Get workspace public_id and validate it
  const workspacePublicId = getWorkspaceId(req);

  // Validate that the workspace exists and get the real ID
  const workspace = await prisma.workspaces.findUnique({
    where: { public_id: workspacePublicId },
    select: { id: true, name: true },
  });

  if (!workspace) {
    throw new AppError(
      WORKSPACE_ACCESS_MESSAGES.WORKSPACE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  // Validate that the user is a member of the workspace (using the real ID)
  const workspaceMember = await prisma.workspace_member.findFirst({
    where: {
      workspace_id: workspace.id,
      user_id: user.id,
    },
    select: {
      id: true,
      role: true,
    },
  });

  if (!workspaceMember) {
    throw new AppError(
      WORKSPACE_ACCESS_MESSAGES.WORKSPACE_ACCESS_DENIED_ERROR,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  return {
    id: workspace.id,
    name: workspace.name,
    role: workspaceMember.role,
  };
}
