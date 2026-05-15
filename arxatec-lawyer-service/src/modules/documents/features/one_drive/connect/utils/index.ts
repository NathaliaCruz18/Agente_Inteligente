import jwt from 'jsonwebtoken';
import {
  MICROSOFT_ONEDRIVE_CALLBACK_URL,
  MICROSOFT_ONEDRIVE_CLIENT_ID,
  JWT_SECRET,
} from '../../../../../../config';
import { AppError } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES } from '../../../../../../constants/messages/modules/documents';
import { HttpStatusCodes, SNOWFLAKE_ID_REGEX } from '../../../../../../constants';
import { MICROSOFT_AUTHORIZE_URL, OAUTH_SCOPES, PURPOSE, STATE_TTL } from '../../shared/constants';

export function signOneDriveOAuthState(
  userId: string,
  workspaceId: string,
  workspacePublicId: string,
): string {
  if (!JWT_SECRET) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_OAUTH_NOT_CONFIGURED_ERROR,
      HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
    );
  }

  if (!SNOWFLAKE_ID_REGEX.test(workspacePublicId)) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_WORKSPACE_REQUIRED_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  return jwt.sign(
    { purpose: PURPOSE, sub: userId, wid: workspaceId, wpid: workspacePublicId },
    JWT_SECRET,
    { expiresIn: STATE_TTL },
  );
}

export function buildOneDriveAuthorizeUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: MICROSOFT_ONEDRIVE_CLIENT_ID,
    redirect_uri: MICROSOFT_ONEDRIVE_CALLBACK_URL,
    response_type: 'code',
    scope: OAUTH_SCOPES,
    response_mode: 'query',
    state,
  });
  return `${MICROSOFT_AUTHORIZE_URL}?${params.toString()}`;
}
