import { Request, Response, NextFunction } from 'express';
import passport from '../../../../../../config/passport';
import { callbackService } from './callback.service';
import { GoogleOAuthProfile } from '../../../../../../types/passport';
import { logger } from '../../../../../../config';
import { ENDPOINT } from '../../../../../../constants';

export async function callbackController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const redirectUrl = ENDPOINT.AUTH_GOOGLE_CALLBACK;
  passport.authenticate(
    'google',
    { session: false },
    async (err: Error | null, profile: GoogleOAuthProfile | false) => {
      if (err || !profile) {
        return res.redirect(`${redirectUrl}?error=OAuthFailed`);
      }

      try {
        const result = await callbackService(profile);

        res.cookie('auth_token', result.token, {
          httpOnly: true,
          secure: false, // dev = false, prod = true
          sameSite: 'lax',
        });

        return res.redirect(redirectUrl);
      } catch (error) {
        logger.error(error, 'Google callback error:');
        return res.redirect(`${redirectUrl}?error=AuthenticationFailed`);
      }
    },
  )(req, res, next);
}
