import { Router } from 'express';
import passport from '../../../../../../config/passport';
import { validateOAuthState } from './redirect.controller';

export const router = Router();

router.get(
  '/',
  (req, res, next) => validateOAuthState(req, res, next),
  (req, res, next) =>
    passport.authenticate('microsoft', {
      scope: ['openid', 'profile', 'email', 'User.Read'],
      session: false,
      state: typeof req.query.state === 'string' ? req.query.state : undefined,
    })(req, res, next),
);
