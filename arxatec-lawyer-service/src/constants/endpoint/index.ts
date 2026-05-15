import { FRONTEND_URL } from '../../config';

export const ENDPOINT = {
  AUTH_GOOGLE_CALLBACK: `${FRONTEND_URL}/oauth/callback`,
  AUTH_MICROSOFT_CALLBACK: `${FRONTEND_URL}/oauth/callback`,
} as const;
