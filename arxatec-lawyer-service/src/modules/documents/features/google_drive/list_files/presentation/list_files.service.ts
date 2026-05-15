import { google } from 'googleapis';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import {
  GOOGLE_DRIVE_CLIENT_ID,
  GOOGLE_DRIVE_CLIENT_SECRET,
  logger,
} from '../../../../../../config';
import {
  findGoogleDriveCredentialForUserWorkspace,
  updateGoogleDriveCredentialAccessToken,
} from '../../shared/data/google_drive.repository';
import { DriveListFilesResult } from '../domain/list_files.types';

function escapeDriveQueryValue(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function buildListQuery(folderId: string | undefined, search?: string): string {
  const parent = folderId && folderId.length > 0 ? folderId : 'root';
  const inParent = `'${escapeDriveQueryValue(parent)}' in parents and trashed = false`;
  if (!search || search.length === 0) {
    return inParent;
  }
  const term = escapeDriveQueryValue(search);
  return `${inParent} and name contains '${term}'`;
}

function mapListPayload(data: unknown): DriveListFilesResult {
  if (typeof data !== 'object' || data === null || !('files' in data)) {
    return { files: [] };
  }
  const raw = data as {
    files?: unknown[];
    nextPageToken?: string;
  };
  const files: DriveListFilesResult['files'] = [];
  if (Array.isArray(raw.files)) {
    for (const item of raw.files) {
      if (typeof item !== 'object' || item === null) continue;
      const o = item as Record<string, unknown>;
      const id = o.id;
      const name = o.name;
      const mimeType = o.mimeType;
      if (typeof id !== 'string' || typeof name !== 'string' || typeof mimeType !== 'string') {
        continue;
      }
      const parents = o.parents;
      files.push({
        id,
        name,
        mimeType,
        ...(Array.isArray(parents) && parents.every((p): p is string => typeof p === 'string')
          ? { parents }
          : {}),
      });
    }
  }
  return {
    files,
    ...(typeof raw.nextPageToken === 'string' && raw.nextPageToken.length > 0
      ? { nextPageToken: raw.nextPageToken }
      : {}),
  };
}

async function getDriveClientForUser(
  userId: string,
  workspaceId: string,
  googleAccountId: string | undefined,
) {
  const row = await findGoogleDriveCredentialForUserWorkspace(userId, workspaceId, googleAccountId);
  if (!row) {
    throw new AppError(
      googleAccountId
        ? DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_ACCOUNT_NOT_FOUND_ERROR
        : DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_NOT_CONNECTED_ERROR,
      googleAccountId ? HttpStatusCodes.NOT_FOUND.code : HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  const oauth2 = new google.auth.OAuth2(GOOGLE_DRIVE_CLIENT_ID, GOOGLE_DRIVE_CLIENT_SECRET);
  oauth2.setCredentials({
    refresh_token: row.refresh_token,
    access_token: row.access_token ?? undefined,
    expiry_date: row.token_expiry ? row.token_expiry.getTime() : undefined,
  });

  await oauth2.getAccessToken();
  const newAccess = oauth2.credentials.access_token;
  const newExpiryMs = oauth2.credentials.expiry_date;
  if (
    newAccess &&
    (newAccess !== row.access_token ||
      (newExpiryMs !== undefined && row.token_expiry?.getTime() !== newExpiryMs))
  ) {
    await updateGoogleDriveCredentialAccessToken(
      row.id,
      newAccess,
      typeof newExpiryMs === 'number' ? new Date(newExpiryMs) : null,
    );
  }

  return google.drive({ version: 'v3', auth: oauth2 });
}

export async function listFilesService(
  userId: string,
  workspaceId: string,
  input: {
    folder_id?: string;
    page_token?: string;
    google_account_id?: string;
    search?: string;
  },
): Promise<DriveListFilesResult> {
  const drive = await getDriveClientForUser(userId, workspaceId, input.google_account_id);
  const q = buildListQuery(input.folder_id, input.search);

  try {
    const { data } = await drive.files.list({
      q,
      fields: 'nextPageToken, files(id, name, mimeType, parents)',
      pageSize: 100,
      supportsAllDrives: true,
      includeItemsFromAllDrives: true,
      ...(input.page_token ? { pageToken: input.page_token } : {}),
    });
    return mapListPayload(data);
  } catch (err) {
    logger.error(err, 'Error listing files in Google Drive');
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_API_ERROR,
      HttpStatusCodes.BAD_GATEWAY.code,
    );
  }
}
