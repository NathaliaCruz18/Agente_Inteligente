import passport from 'passport';
import { Strategy as FacebookStrategy } from 'passport-facebook';
import { FACEBOOK_CLIENT_ID, FACEBOOK_CLIENT_SECRET, FACEBOOK_CALLBACK_URL, logger } from '../..';
import { PASSPORT_MESSAGES } from '../../../constants/messages';
import { ExtendedFacebookProfile } from '../../../types';

if (FACEBOOK_CLIENT_ID && FACEBOOK_CLIENT_SECRET && FACEBOOK_CALLBACK_URL) {
  passport.use(
    new FacebookStrategy(
      {
        clientID: FACEBOOK_CLIENT_ID,
        clientSecret: FACEBOOK_CLIENT_SECRET,
        callbackURL: FACEBOOK_CALLBACK_URL,
        profileFields: ['id', 'emails', 'name', 'photos'],
      },
      (accessToken, _refreshToken, profile, done) => {
        const extendedProfile: ExtendedFacebookProfile = {
          ...profile,
          _accessToken: accessToken,
        };
        done(null, extendedProfile);
      },
    ),
  );
} else {
  logger.warn(PASSPORT_MESSAGES.FACEBOOK_CLIENT_ID_NOT_CONFIGURED_ERROR);
}

export default passport;
