import { google } from 'googleapis';
import { GaxiosError } from 'gaxios';
import type { GaxiosResponseWithHTTP2 } from 'googleapis-common';
import type { Readable } from 'stream';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { GOOGLE_DRIVE_CLIENT_ID, GOOGLE_DRIVE_CLIENT_SECRET } from '../../../../../../config';
import {
  findGoogleDriveCredentialForUserWorkspace,
  updateGoogleDriveCredentialAccessToken,
} from '../../shared/data/google_drive.repository';
import { buildDownloadUrlAndExportMime, sanitizeFilename } from '../../shared/utils';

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

export async function getDrivePreviewUrlPayload(
  userId: string,
  workspaceId: string,
  fileId: string,
  googleAccountId: string | undefined,
): Promise<{ url: string | null; mimeType: string }> {
  const drive = await getDriveClientForUser(userId, workspaceId, googleAccountId);

  try {
    const { data } = await drive.files.get({
      fileId,
      fields: 'mimeType,webViewLink',
      supportsAllDrives: true,
    });
    const mimeType = data.mimeType;
    if (typeof mimeType !== 'string') {
      throw new AppError(
        DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_API_ERROR,
        HttpStatusCodes.BAD_GATEWAY.code,
      );
    }
    return {
      url: typeof data.webViewLink === 'string' ? data.webViewLink : null,
      mimeType,
    };
  } catch (err) {
    if (err instanceof GaxiosError && err.response?.status === 404) {
      throw new AppError(
        DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_FILE_NOT_FOUND_ERROR,
        HttpStatusCodes.NOT_FOUND.code,
      );
    }
    if (err instanceof AppError) {
      throw err;
    }
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_API_ERROR,
      HttpStatusCodes.BAD_GATEWAY.code,
    );
  }
}

export async function previewFileService(
  userId: string,
  workspaceId: string,
  fileId: string,
  googleAccountId: string | undefined,
  mode: 'inline' | 'attachment',
): Promise<{
  stream: GaxiosResponseWithHTTP2<Readable>;
  contentType: string;
  contentDisposition: string;
}> {
  const drive = await getDriveClientForUser(userId, workspaceId, googleAccountId);

  let meta: { name: string; mimeType: string };
  try {
    const { data } = await drive.files.get({
      fileId,
      fields: 'id,name,mimeType',
      supportsAllDrives: true,
    });
    const name = data.name;
    const mimeType = data.mimeType;
    if (typeof name !== 'string' || typeof mimeType !== 'string') {
      throw new AppError(
        DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_API_ERROR,
        HttpStatusCodes.BAD_GATEWAY.code,
      );
    }
    meta = { name, mimeType };
  } catch (err) {
    if (err instanceof GaxiosError && err.response?.status === 404) {
      throw new AppError(
        DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_FILE_NOT_FOUND_ERROR,
        HttpStatusCodes.NOT_FOUND.code,
      );
    }
    if (err instanceof AppError) {
      throw err;
    }
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_API_ERROR,
      HttpStatusCodes.BAD_GATEWAY.code,
    );
  }

  const { isExport, exportMime } = buildDownloadUrlAndExportMime(fileId, meta.mimeType);

  let streamResponse: GaxiosResponseWithHTTP2<Readable>;
  try {
    if (isExport && exportMime) {
      streamResponse = await drive.files.export(
        { fileId, mimeType: exportMime },
        { responseType: 'stream' },
      );
    } else {
      streamResponse = await drive.files.get(
        { fileId, alt: 'media', supportsAllDrives: true },
        { responseType: 'stream' },
      );
    }
  } catch (err) {
    if (err instanceof GaxiosError && err.response?.status === 404) {
      throw new AppError(
        DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_FILE_NOT_FOUND_ERROR,
        HttpStatusCodes.NOT_FOUND.code,
      );
    }
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_API_ERROR,
      HttpStatusCodes.BAD_GATEWAY.code,
    );
  }

  if (streamResponse.status === 404) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_FILE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }
  if (streamResponse.status !== 200) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_API_ERROR,
      HttpStatusCodes.BAD_GATEWAY.code,
    );
  }

  const headerCt = streamResponse.headers['content-type'];
  const contentType =
    typeof headerCt === 'string' && headerCt.length > 0
      ? headerCt
      : isExport && exportMime
        ? exportMime
        : 'application/octet-stream';

  const safeName = sanitizeFilename(meta.name);
  const dispositionType = mode === 'inline' ? 'inline' : 'attachment';
  const contentDisposition = `${dispositionType}; filename="${safeName}"`;

  return {
    stream: streamResponse,
    contentType,
    contentDisposition,
  };
}
