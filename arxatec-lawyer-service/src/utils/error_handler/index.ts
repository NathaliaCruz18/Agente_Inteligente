import { Request, Response } from 'express';
import { ZodError } from 'zod';
import { HttpStatusCodes, ERROR_HANDLER_MESSAGES } from '../../constants';
import { buildHttpResponse, AppError } from '..';
import {
  type ValidationErrorDetails,
  type DatabaseErrorMeta,
  type PrismaValidationError,
  type PrismaKnownRequestError,
  isPrismaClientKnownRequestError,
  isPrismaClientValidationError,
} from '../../infrastructure/prisma';
import { NODE_ENV, logger } from '../../config';
import { NODE_ENV as NODE_ENV_TYPE } from '../../types';

export function handleZodError(error: ZodError, req: Request) {
  const firstMessage = error.issues[0]?.message ?? ERROR_HANDLER_MESSAGES.VALIDATION_ERROR;

  const validationDetails: ValidationErrorDetails[] = error.issues.map((issue) => ({
    path: issue.path.join('.'),
    code: issue.code,
    message: issue.message,
  }));

  return buildHttpResponse(HttpStatusCodes.BAD_REQUEST.code, firstMessage, req.path, undefined, {
    issues: validationDetails,
  });
}

function handlePrismaValidationError(error: PrismaValidationError, req: Request) {
  const errorMeta: DatabaseErrorMeta = {
    details: error.message,
  };

  return buildHttpResponse(
    HttpStatusCodes.BAD_REQUEST.code,
    ERROR_HANDLER_MESSAGES.PRISMA_VALIDATION_ERROR,
    req.path,
    undefined,
    errorMeta,
  );
}

function handlePrismaKnownRequestError(error: PrismaKnownRequestError, req: Request) {
  const errorMeta: DatabaseErrorMeta = error.meta ?? {};

  return buildHttpResponse(
    HttpStatusCodes.BAD_REQUEST.code,
    ERROR_HANDLER_MESSAGES.PRISMA_REQUEST_ERROR,
    req.path,
    undefined,
    errorMeta,
  );
}

function handleGenericError(error: unknown, req: Request) {
  const isDevelopment = NODE_ENV !== NODE_ENV_TYPE.PRODUCTION;

  let errorMessage: string;

  if (isDevelopment) {
    if (error instanceof Error) {
      errorMessage = error.stack ?? error.message;
    } else {
      errorMessage = String(error);
    }
  } else {
    errorMessage = ERROR_HANDLER_MESSAGES.INTERNAL_SERVER_ERROR;
  }

  return buildHttpResponse(HttpStatusCodes.INTERNAL_SERVER_ERROR.code, errorMessage, req.path);
}

export const handleServerError = (res: Response, req: Request, error: unknown): Response => {
  if (error instanceof Error) {
    logger.error({ err: error }, 'Server error');
  } else {
    logger.error({ err: String(error) }, 'Server error');
  }

  if (error instanceof ZodError) {
    const payload = handleZodError(error, req);
    return res.status(payload.status).json(payload);
  }

  if (error instanceof AppError) {
    const payload = buildHttpResponse(error.statusCode, error.message, req.path, undefined, error.meta);
    return res.status(error.statusCode).json(payload);
  }

  if (isPrismaClientValidationError(error)) {
    const payload = handlePrismaValidationError(error, req);
    return res.status(payload.status).json(payload);
  }

  if (isPrismaClientKnownRequestError(error)) {
    const payload = handlePrismaKnownRequestError(error, req);
    return res.status(payload.status).json(payload);
  }

  const payload = handleGenericError(error, req);
  return res.status(payload.status).json(payload);
};