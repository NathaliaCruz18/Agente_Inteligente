import { google } from 'googleapis';
import { GaxiosError } from 'gaxios';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { GOOGLE_DRIVE_CLIENT_ID, GOOGLE_DRIVE_CLIENT_SECRET } from '../../../../../../config';
import {
  findGoogleDriveCredentialForUserWorkspace,
  updateGoogleDriveCredentialAccessToken,
} from '../../shared/data/google_drive.repository';
import { METADATA_FIELDS } from '../../shared/constants';
import { DriveFileMetadata } from '../../shared/domain/google_drive.types';
import { mapMetadataPayload } from '../../shared/utils';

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

export async function getFileService(
  userId: string,
  workspaceId: string,
  fileId: string,
  googleAccountId?: string,
): Promise<DriveFileMetadata> {
  const drive = await getDriveClientForUser(userId, workspaceId, googleAccountId);

  try {
    const { data } = await drive.files.get({
      fileId,
      fields: METADATA_FIELDS,
      supportsAllDrives: true,
    });
    return mapMetadataPayload(data);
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
}
