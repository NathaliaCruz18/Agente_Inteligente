import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { DRIVE_FILES_API, GOOGLE_FOLDER_MIME } from '../constants';
import { DriveFileMetadata } from '../domain/google_drive.types';

export function buildDownloadUrlAndExportMime(
  fileId: string,
  mimeType: string,
): { url: string; isExport: boolean; exportMime?: string } {
  if (mimeType === GOOGLE_FOLDER_MIME) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_FOLDER_NOT_FILE_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  if (mimeType.startsWith('application/vnd.google-apps.')) {
    const exportMime = exportMimeForGoogleApps(mimeType);
    if (!exportMime) {
      throw new AppError(
        DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_API_ERROR,
        HttpStatusCodes.BAD_REQUEST.code,
      );
    }
    return {
      url: `${DRIVE_FILES_API}/${encodeURIComponent(fileId)}/export`,
      isExport: true,
      exportMime,
    };
  }

  return {
    url: `${DRIVE_FILES_API}/${encodeURIComponent(fileId)}`,
    isExport: false,
  };
}

export function sanitizeFilename(name: string): string {
  return name.replace(/[/\\?%*:|"<>]/g, '_').slice(0, 200) || 'download';
}

export function exportMimeForGoogleApps(mimeType: string): string | null {
  const map: Record<string, string> = {
    'application/vnd.google-apps.document': 'application/pdf',
    'application/vnd.google-apps.spreadsheet':
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.google-apps.presentation':
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.google-apps.drawing': 'application/pdf',
  };
  return map[mimeType] ?? null;
}

export function mapMetadataPayload(data: unknown): DriveFileMetadata {
  if (typeof data !== 'object' || data === null) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_API_ERROR,
      HttpStatusCodes.BAD_GATEWAY.code,
    );
  }
  const o = data as Record<string, unknown>;
  const id = o.id;
  const name = o.name;
  const mimeType = o.mimeType;
  if (typeof id !== 'string' || typeof name !== 'string' || typeof mimeType !== 'string') {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_API_ERROR,
      HttpStatusCodes.BAD_GATEWAY.code,
    );
  }
  const parents = o.parents;
  const size = o.size;
  const md5Checksum = o.md5Checksum;
  const modifiedTime = o.modifiedTime;
  const webViewLink = o.webViewLink;
  const webContentLink = o.webContentLink;
  const thumbnailLink = o.thumbnailLink;

  return {
    id,
    name,
    mimeType,
    ...(Array.isArray(parents) && parents.every((p): p is string => typeof p === 'string')
      ? { parents }
      : {}),
    ...(typeof size === 'string' ? { size } : {}),
    ...(typeof md5Checksum === 'string' ? { md5Checksum } : {}),
    ...(typeof modifiedTime === 'string' ? { modifiedTime } : {}),
    ...(typeof webViewLink === 'string' ? { webViewLink } : {}),
    ...(typeof webContentLink === 'string' ? { webContentLink } : {}),
    ...(typeof thumbnailLink === 'string' ? { thumbnailLink } : {}),
  };
}
