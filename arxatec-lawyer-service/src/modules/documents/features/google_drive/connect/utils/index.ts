import jwt from 'jsonwebtoken';
import {
  GOOGLE_DRIVE_CALLBACK_URL,
  GOOGLE_DRIVE_CLIENT_ID,
  JWT_SECRET,
} from '../../../../../../config';
import { AppError } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES } from '../../../../../../constants/messages/modules/documents';
import { HttpStatusCodes, SNOWFLAKE_ID_REGEX } from '../../../../../../constants';
import { GOOGLE_AUTHORIZE_URL, OAUTH_SCOPES, PURPOSE, STATE_TTL } from '../../shared/constants';

export function signGoogleDriveOAuthState(
  userId: string,
  workspaceId: string,
  workspacePublicId: string,
): string {
  if (!JWT_SECRET) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_OAUTH_NOT_CONFIGURED_ERROR,
      HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
    );
  }

  if (!SNOWFLAKE_ID_REGEX.test(workspacePublicId)) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_WORKSPACE_REQUIRED_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  return jwt.sign(
    { purpose: PURPOSE, sub: userId, wid: workspaceId, wpid: workspacePublicId },
    JWT_SECRET,
    { expiresIn: STATE_TTL },
  );
}

export function buildGoogleDriveAuthorizeUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: GOOGLE_DRIVE_CLIENT_ID,
    redirect_uri: GOOGLE_DRIVE_CALLBACK_URL,
    response_type: 'code',
    scope: OAUTH_SCOPES,
    access_type: 'offline',
    prompt: 'consent',
    state,
  });
  return `${GOOGLE_AUTHORIZE_URL}?${params.toString()}`;
}
