import passport from 'passport';
import {
  Strategy as MicrosoftStrategy,
  type MicrosoftStrategyOptions,
} from 'passport-microsoft';
import {
  MICROSOFT_CALLBACK_URL,
  MICROSOFT_CLIENT_ID,
  MICROSOFT_CLIENT_SECRET,
  MICROSOFT_TENANT,
  logger,
} from '../..';
import { PASSPORT_MESSAGES } from '../../../constants/messages';
import type { MicrosoftOAuthProfile } from '../../../types/passport';

/** Runtime option supported by passport-microsoft; missing from @types/passport-microsoft */
type MicrosoftStrategyOptionsExtended = MicrosoftStrategyOptions & {
  addUPNAsEmail?: boolean;
};

/** Same shape as passport-oauth2 `VerifyCallback` (module is transitive-only). */
type MicrosoftOAuthVerifyDone = (
  err?: Error | null | unknown,
  user?: Express.User | false,
  info?: object,
) => void;

if (MICROSOFT_CLIENT_ID && MICROSOFT_CLIENT_SECRET && MICROSOFT_CALLBACK_URL) {
  const microsoftOptions: MicrosoftStrategyOptionsExtended = {
    clientID: MICROSOFT_CLIENT_ID,
    clientSecret: MICROSOFT_CLIENT_SECRET,
    callbackURL: MICROSOFT_CALLBACK_URL,
    tenant: MICROSOFT_TENANT,
    scope: ['openid', 'profile', 'email', 'User.Read'],
    addUPNAsEmail: true,
  };

  passport.use(
    new MicrosoftStrategy(
      microsoftOptions,
      (
        _accessToken: string,
        _refreshToken: string,
        profile: MicrosoftOAuthProfile,
        done: MicrosoftOAuthVerifyDone,
      ) => {
        return done(null, profile);
      },
    ),
  );
} else {
  logger.warn(PASSPORT_MESSAGES.MICROSOFT_CLIENT_ID_NOT_CONFIGURED_ERROR);
}

export default passport;
