import { Profile } from 'passport-facebook';
import { Profile as GoogleProfile } from 'passport-google-oauth20';

export interface ExtendedFacebookProfile extends Profile {
  _accessToken: string;
}

/** Normalized Microsoft Graph profile from passport-microsoft */
export interface MicrosoftOAuthProfile {
  provider: string;
  id: string;
  displayName?: string;
  name?: { familyName?: string; givenName?: string };
  userPrincipalName?: string;
  emails?: { type?: string; value: string }[];
  _json?: {
    id?: string;
    mail?: string | null;
    userPrincipalName?: string;
    givenName?: string;
    surname?: string;
    displayName?: string;
  };
}

export interface GoogleOAuthProfile extends GoogleProfile {
  _json: {
    iss: string;
    aud: string;
    sub: string;
    iat: number;
    exp: number;
    email?: string;
    email_verified?: boolean;
    given_name?: string;
    family_name?: string;
    picture?: string;
    azp?: string;
    at_hash?: string;
    name?: string;
    locale?: string;
    hd?: string;
    profile?: string;
  };
  picture?: string;
}
