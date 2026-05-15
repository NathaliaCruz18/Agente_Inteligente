import type { Request } from 'express';
import prisma from '../../config/prisma_client';
import { AppError } from '../errors';
import { HttpStatusCodes, UUID_REGEX, AUTHENTICATED_USER_MESSAGES } from '../../constants';
import { AuthUser, AuthenticatedRequest } from '../../types';

/**
 * Validates that the user ID is a valid UUID
 */
function validateUserId(userId: string): void {
  if (!UUID_REGEX.test(userId)) {
    throw new AppError(
      AUTHENTICATED_USER_MESSAGES.INVALID_USER_ID_ERROR,
      HttpStatusCodes.UNAUTHORIZED.code,
    );
  }
}

/**
 * Validates that the email is present
 */
function validateEmail(email: string | undefined): asserts email is string {
  if (!email) {
    throw new AppError(
      AUTHENTICATED_USER_MESSAGES.MISSING_EMAIL_ERROR,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }
}

/**
 * Extracts and validates basic user data from the request
 */
export function getUser(req: Request): AuthUser {
  const authenticatedRequest = req as unknown as AuthenticatedRequest;
  const requestUser = authenticatedRequest.user;

  if (!requestUser?.id) {
    throw new AppError(
      AUTHENTICATED_USER_MESSAGES.INVALID_TOKEN_ERROR,
      HttpStatusCodes.UNAUTHORIZED.code,
    );
  }

  validateUserId(requestUser.id);
  validateEmail(requestUser.email);

  return {
    id: requestUser.id,
    email: requestUser.email,
  };
}

/**
 * Gets and validates an authenticated user from the database
 */
export async function getAuthenticatedUser(req: Request): Promise<AuthUser> {
  const { id: userId } = getUser(req);

  const databaseUser = await prisma.users.findUniqueOrThrow({
    where: { id: userId },
    select: { id: true, email: true },
  });

  validateEmail(databaseUser.email);

  return {
    id: databaseUser.id,
    email: databaseUser.email,
  };
}
