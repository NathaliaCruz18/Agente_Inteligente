import axios from 'axios';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import {
  MICROSOFT_ONEDRIVE_CLIENT_ID,
  MICROSOFT_ONEDRIVE_CLIENT_SECRET,
  MICROSOFT_ONEDRIVE_CALLBACK_URL,
  logger,
} from '../../../../../../config';
import { MICROSOFT_TOKEN_URL } from '../constants';
import {
  findOneDriveCredentialForUserWorkspace,
  updateOneDriveCredentialAccessToken,
} from '../data/one_drive.repository';
import type { OneDriveFileMetadata, MicrosoftTokenResponse } from '../domain/one_drive.types';
import { ONEDRIVE_FOLDER_FACET_KEY } from '../constants';

export function sanitizeFilename(name: string): string {
  return name.replace(/[/\\?%*:|"<>]/g, '_').slice(0, 200) || 'download';
}

export function mapDriveItemToMetadata(item: Record<string, unknown>): OneDriveFileMetadata {
  const id = item.id;
  const name = item.name;
  if (typeof id !== 'string' || typeof name !== 'string') {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_API_ERROR,
      HttpStatusCodes.BAD_GATEWAY.code,
    );
  }

  const file = item.file as Record<string, unknown> | undefined;
  const mimeType =
    typeof file?.mimeType === 'string' ? file.mimeType : 'application/octet-stream';
  const isFolder = ONEDRIVE_FOLDER_FACET_KEY in item;

  const size = item.size;
  const lastModifiedDateTime = item.lastModifiedDateTime;
  const webUrl = item.webUrl;
  const parentReference = item.parentReference as
    | { id?: string; path?: string }
    | undefined;

  return {
    id,
    name,
    mimeType: isFolder ? 'folder' : mimeType,
    isFolder,
    ...(typeof size === 'number' ? { size } : {}),
    ...(typeof lastModifiedDateTime === 'string' ? { lastModifiedDateTime } : {}),
    ...(typeof webUrl === 'string' ? { webUrl } : {}),
    ...(parentReference ? { parentReference } : {}),
  };
}

async function refreshAccessToken(refreshToken: string): Promise<MicrosoftTokenResponse> {
  const body = new URLSearchParams({
    client_id: MICROSOFT_ONEDRIVE_CLIENT_ID,
    client_secret: MICROSOFT_ONEDRIVE_CLIENT_SECRET,
    redirect_uri: MICROSOFT_ONEDRIVE_CALLBACK_URL,
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
  });

  const { status, data } = await axios.post<MicrosoftTokenResponse>(
    MICROSOFT_TOKEN_URL,
    body.toString(),
    {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      validateStatus: () => true,
    },
  );

  if (status !== 200 || typeof data?.access_token !== 'string') {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_API_ERROR,
      HttpStatusCodes.BAD_GATEWAY.code,
    );
  }

  return data;
}

export async function getGraphAccessToken(
  userId: string,
  workspaceId: string,
  microsoftAccountId: string | undefined,
): Promise<{ accessToken: string; credentialId: string }> {
  const row = await findOneDriveCredentialForUserWorkspace(userId, workspaceId, microsoftAccountId);
  if (!row) {
    throw new AppError(
      microsoftAccountId
        ? DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_ACCOUNT_NOT_FOUND_ERROR
        : DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_NOT_CONNECTED_ERROR,
      microsoftAccountId ? HttpStatusCodes.NOT_FOUND.code : HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  const now = Date.now();
  const expiryMs = row.token_expiry ? row.token_expiry.getTime() : 0;
  const bufferMs = 5 * 60 * 1000;

  if (row.access_token && expiryMs > now + bufferMs) {
    return { accessToken: row.access_token, credentialId: row.id };
  }

  try {
    const tokens = await refreshAccessToken(row.refresh_token);
    const newAccessToken = tokens.access_token!;
    const newExpiry =
      typeof tokens.expires_in === 'number'
        ? new Date(Date.now() + tokens.expires_in * 1000)
        : null;

    await updateOneDriveCredentialAccessToken(row.id, newAccessToken, newExpiry);

    return { accessToken: newAccessToken, credentialId: row.id };
  } catch (err) {
    if (err instanceof AppError) throw err;
    logger.error(err, 'Failed to refresh OneDrive access token');
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_API_ERROR,
      HttpStatusCodes.BAD_GATEWAY.code,
    );
  }
}
