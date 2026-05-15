import jwt, { JwtPayload } from 'jsonwebtoken';
import { FRONTEND_URL, JWT_SECRET } from '../../../../../../config';
import {
  DOCUMENTS_FOLDERS_MESSAGES,
  HttpStatusCodes,
  SNOWFLAKE_ID_REGEX,
  UUID_REGEX,
} from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { PURPOSE } from '../../shared/constants';

export interface GoogleDriveOAuthStatePayload {
  userId: string;
  workspaceId: string;
  workspacePublicId: string;
}

export function verifyGoogleDriveOAuthState(state: string): GoogleDriveOAuthStatePayload {
  if (!JWT_SECRET) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_OAUTH_NOT_CONFIGURED_ERROR,
      HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
    );
  }

  const decoded = jwt.verify(state, JWT_SECRET) as JwtPayload & {
    purpose?: string;
    sub?: string;
    wid?: string;
    wpid?: string;
  };

  if (
    decoded.purpose !== PURPOSE ||
    typeof decoded.sub !== 'string' ||
    typeof decoded.wid !== 'string' ||
    typeof decoded.wpid !== 'string' ||
    !UUID_REGEX.test(decoded.wid) ||
    !SNOWFLAKE_ID_REGEX.test(decoded.wpid)
  ) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_OAUTH_CALLBACK_FAILED_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  return {
    userId: decoded.sub,
    workspaceId: decoded.wid,
    workspacePublicId: decoded.wpid,
  };
}

export function buildDocumentsGoogleDriveOAuthReturnUrl(workspacePublicId: string): string {
  return `${FRONTEND_URL}/${workspacePublicId}/documentos/unidad`;
}
