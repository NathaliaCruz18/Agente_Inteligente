import type { RequestHandler } from 'express';

import { ASSISTANT_SYNC_TOKEN } from '../../config';
import { HttpStatusCodes } from '../../constants';
import { buildHttpResponse } from '../../utils';
import { logger } from '../../config/logger';
import { AUTHENTICATE_ASSISTANT_INTERNAL_MESSAGES } from '../../constants';

export const authenticateAssistantInternal: RequestHandler = (req, res, next) => {
  try {
    if (!ASSISTANT_SYNC_TOKEN) {
      return res
        .status(HttpStatusCodes.INTERNAL_SERVER_ERROR.code)
        .json(
          buildHttpResponse(
            HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
            AUTHENTICATE_ASSISTANT_INTERNAL_MESSAGES.ASSISTANT_SYNC_TOKEN_NOT_CONFIGURED_ERROR,
            req.path,
          ),
        );
    }

    const rawHeader = req.headers['x-assistant-token'];
    const token = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;

    if (!token) {
      return res
        .status(HttpStatusCodes.UNAUTHORIZED.code)
        .json(
          buildHttpResponse(
            HttpStatusCodes.UNAUTHORIZED.code,
            AUTHENTICATE_ASSISTANT_INTERNAL_MESSAGES.ASSISTANT_TOKEN_REQUIRED_ERROR,
            req.path,
          ),
        );
    }

    if (token !== ASSISTANT_SYNC_TOKEN) {
      return res
        .status(HttpStatusCodes.UNAUTHORIZED.code)
        .json(
          buildHttpResponse(
            HttpStatusCodes.UNAUTHORIZED.code,
            AUTHENTICATE_ASSISTANT_INTERNAL_MESSAGES.ASSISTANT_TOKEN_INVALID_ERROR,
            req.path,
          ),
        );
    }

    next();
  } catch {
    logger.error('Error en authenticateAssistantInternal');
    return res
      .status(HttpStatusCodes.INTERNAL_SERVER_ERROR.code)
      .json(
        buildHttpResponse(
          HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
          AUTHENTICATE_ASSISTANT_INTERNAL_MESSAGES.INTERNAL_SERVER_ERROR,
          req.path,
        ),
      );
  }
};
