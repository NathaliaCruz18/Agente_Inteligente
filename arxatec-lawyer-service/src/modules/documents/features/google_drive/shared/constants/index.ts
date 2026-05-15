export const DRIVE_FILES_API = 'https://www.googleapis.com/drive/v3/files';
export const GOOGLE_FOLDER_MIME = 'application/vnd.google-apps.folder';

export const METADATA_FIELDS = [
  'id',
  'name',
  'mimeType',
  'parents',
  'size',
  'md5Checksum',
  'modifiedTime',
  'webViewLink',
  'webContentLink',
  'thumbnailLink',
].join(',');

export const PURPOSE = 'google_drive_oauth';
export const STATE_TTL = '10m';

export const GOOGLE_AUTHORIZE_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
export const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
export const GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v2/userinfo';

/** Drive +  identity for very user. */
export const OAUTH_SCOPES = [
  'https://www.googleapis.com/auth/drive',
  'openid',
  'email',
  'profile',
].join(' ');
