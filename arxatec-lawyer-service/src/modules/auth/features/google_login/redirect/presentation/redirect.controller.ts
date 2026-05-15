import { Request, Response, NextFunction } from 'express';
import { OAuthStateSchema } from '../domain/redirect.schema';

export function validateOAuthState(req: Request, _res: Response, next: NextFunction) {
  OAuthStateSchema.parse(req.query);
  next();
}
