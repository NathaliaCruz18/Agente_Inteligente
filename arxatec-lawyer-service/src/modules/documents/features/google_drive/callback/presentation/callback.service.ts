import axios from 'axios';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import {
  assertUserExistsForGoogleDrive,
  findGoogleDriveCredentialByUserWorkspaceAndAccount,
  findWorkspaceMembershipForUser,
  upsertGoogleDriveCredential,
} from '../data/callback.repository';
import { GOOGLE_TOKEN_URL, GOOGLE_USERINFO_URL } from '../../shared/constants';
import { GoogleTokenResponse } from '../../shared/domain/google_drive.types';
import {
  GOOGLE_DRIVE_CALLBACK_URL,
  GOOGLE_DRIVE_CLIENT_ID,
  GOOGLE_DRIVE_CLIENT_SECRET,
} from '../../../../../../config';

export interface GoogleOAuthUserInfo {
  id: string;
  email?: string;
}

export async function callbackService(
  userId: string,
  workspaceId: string,
  tokens: GoogleTokenResponse,
): Promise<void> {
  await assertUserExistsForGoogleDrive(userId);

  const membership = await findWorkspaceMembershipForUser(userId, workspaceId);
  if (!membership) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_WORKSPACE_ACCESS_DENIED_ERROR,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  const googleUser = await fetchGoogleOAuthUserInfo(tokens.access_token!);

  const existing = await findGoogleDriveCredentialByUserWorkspaceAndAccount(
    userId,
    workspaceId,
    googleUser.id,
  );

  const refreshToken = tokens.refresh_token ?? existing?.refresh_token;
  if (!refreshToken) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_OAUTH_REFRESH_TOKEN_REQUIRED_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  const accessToken = tokens.access_token ?? null;
  const tokenExpiry =
    typeof tokens.expires_in === 'number' ? new Date(Date.now() + tokens.expires_in * 1000) : null;

  await upsertGoogleDriveCredential({
    userId,
    workspaceId,
    googleAccountId: googleUser.id,
    emailCreate: googleUser.email ?? null,
    refreshToken,
    accessToken,
    tokenExpiry,
    oauthRefreshToken: tokens.refresh_token,
    emailUpdate: googleUser.email,
  });
}

export async function fetchGoogleOAuthUserInfo(accessToken: string): Promise<GoogleOAuthUserInfo> {
  const { status, data } = await axios.get<{ id?: string; email?: string }>(GOOGLE_USERINFO_URL, {
    headers: { Authorization: `Bearer ${accessToken}` },
    validateStatus: () => true,
  });

  if (status !== 200 || typeof data?.id !== 'string' || data.id.length === 0) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_OAUTH_CALLBACK_FAILED_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  return { id: data.id, email: typeof data.email === 'string' ? data.email : undefined };
}

export async function exchangeGoogleDriveAuthorizationCode(
  code: string,
): Promise<GoogleTokenResponse> {
  const body = new URLSearchParams({
    code,
    client_id: GOOGLE_DRIVE_CLIENT_ID,
    client_secret: GOOGLE_DRIVE_CLIENT_SECRET,
    redirect_uri: GOOGLE_DRIVE_CALLBACK_URL,
    grant_type: 'authorization_code',
  });

  const { status, data } = await axios.post<GoogleTokenResponse>(
    GOOGLE_TOKEN_URL,
    body.toString(),
    {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      validateStatus: () => true,
    },
  );

  if (
    status !== 200 ||
    typeof data !== 'object' ||
    data === null ||
    typeof data.access_token !== 'string'
  ) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_OAUTH_CALLBACK_FAILED_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  return data;
}
