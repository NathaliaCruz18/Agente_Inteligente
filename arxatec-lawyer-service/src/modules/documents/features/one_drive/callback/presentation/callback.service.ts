import axios from 'axios';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import {
  assertUserExistsForOneDrive,
  findOneDriveCredentialByUserWorkspaceAndAccount,
  findWorkspaceMembershipForUser,
  upsertOneDriveCredential,
} from '../data/callback.repository';
import { MICROSOFT_TOKEN_URL, MICROSOFT_GRAPH_ME_URL } from '../../shared/constants';
import { MicrosoftTokenResponse } from '../../shared/domain/one_drive.types';
import {
  MICROSOFT_ONEDRIVE_CALLBACK_URL,
  MICROSOFT_ONEDRIVE_CLIENT_ID,
  MICROSOFT_ONEDRIVE_CLIENT_SECRET,
} from '../../../../../../config';

export interface MicrosoftOAuthUserInfo {
  id: string;
  email?: string;
}

export async function callbackService(
  userId: string,
  workspaceId: string,
  tokens: MicrosoftTokenResponse,
): Promise<void> {
  await assertUserExistsForOneDrive(userId);

  const membership = await findWorkspaceMembershipForUser(userId, workspaceId);
  if (!membership) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_WORKSPACE_ACCESS_DENIED_ERROR,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  const msUser = await fetchMicrosoftOAuthUserInfo(tokens.access_token!);

  const existing = await findOneDriveCredentialByUserWorkspaceAndAccount(
    userId,
    workspaceId,
    msUser.id,
  );

  const refreshToken = tokens.refresh_token ?? existing?.refresh_token;
  if (!refreshToken) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_OAUTH_REFRESH_TOKEN_REQUIRED_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  const accessToken = tokens.access_token ?? null;
  const tokenExpiry =
    typeof tokens.expires_in === 'number' ? new Date(Date.now() + tokens.expires_in * 1000) : null;

  await upsertOneDriveCredential({
    userId,
    workspaceId,
    microsoftAccountId: msUser.id,
    emailCreate: msUser.email ?? null,
    refreshToken,
    accessToken,
    tokenExpiry,
    oauthRefreshToken: tokens.refresh_token,
    emailUpdate: msUser.email,
  });
}

export async function fetchMicrosoftOAuthUserInfo(
  accessToken: string,
): Promise<MicrosoftOAuthUserInfo> {
  const { status, data } = await axios.get<{ id?: string; mail?: string; userPrincipalName?: string }>(
    MICROSOFT_GRAPH_ME_URL,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      validateStatus: () => true,
    },
  );

  if (status !== 200 || typeof data?.id !== 'string' || data.id.length === 0) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_OAUTH_CALLBACK_FAILED_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  const email =
    typeof data.mail === 'string' && data.mail.length > 0
      ? data.mail
      : typeof data.userPrincipalName === 'string'
        ? data.userPrincipalName
        : undefined;

  return { id: data.id, email };
}

export async function exchangeOneDriveAuthorizationCode(
  code: string,
): Promise<MicrosoftTokenResponse> {
  const body = new URLSearchParams({
    code,
    client_id: MICROSOFT_ONEDRIVE_CLIENT_ID,
    client_secret: MICROSOFT_ONEDRIVE_CLIENT_SECRET,
    redirect_uri: MICROSOFT_ONEDRIVE_CALLBACK_URL,
    grant_type: 'authorization_code',
  });

  const { status, data } = await axios.post<MicrosoftTokenResponse>(
    MICROSOFT_TOKEN_URL,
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
      DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_OAUTH_CALLBACK_FAILED_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  return data;
}
