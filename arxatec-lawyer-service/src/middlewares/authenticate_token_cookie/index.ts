import type { RequestHandler } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { JWT_SECRET } from '../../config';
import { AUTHENTICATE_TOKEN_COOKIE_MESSAGES, HttpStatusCodes } from '../../constants';
import { buildHttpResponse } from '../../utils';
import { AuthUser } from '../../types';

export const authenticateTokenCookie: RequestHandler = (req, res, next) => {
  const token = req.cookies.auth_token;
  if (!token)
    return res
      .status(HttpStatusCodes.UNAUTHORIZED.code)
      .json(
        buildHttpResponse(
          HttpStatusCodes.UNAUTHORIZED.code,
          AUTHENTICATE_TOKEN_COOKIE_MESSAGES.NO_TOKEN_ERROR,
          req.path,
        ),
      );

  try {
    const payload = jwt.verify(token, JWT_SECRET!) as JwtPayload & AuthUser;
    req.user = {
      id: payload.id,
      email: payload.email,
    };
    next();
  } catch {
    return res
      .status(HttpStatusCodes.UNAUTHORIZED.code)
      .json(
        buildHttpResponse(
          HttpStatusCodes.UNAUTHORIZED.code,
          AUTHENTICATE_TOKEN_COOKIE_MESSAGES.INVALID_OR_EXPIRED_TOKEN_ERROR,
          req.path,
        ),
      );
  }
};
