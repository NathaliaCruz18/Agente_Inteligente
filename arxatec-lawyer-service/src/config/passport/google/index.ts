import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_CALLBACK_URL, logger } from '../..';
import { PASSPORT_MESSAGES } from '../../../constants/messages';

if (GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: GOOGLE_CLIENT_ID,
        clientSecret: GOOGLE_CLIENT_SECRET,
        callbackURL: GOOGLE_CALLBACK_URL,
      },
      (_accessToken, _refreshToken, profile, done) => {
        return done(null, profile);
      },
    ),
  );
} else {
  logger.warn(PASSPORT_MESSAGES.GOOGLE_CLIENT_ID_NOT_CONFIGURED_ERROR);
}

export default passport;
